import "./Preloader.scss"
import React, {useEffect, useRef, useState} from 'react'
import {useUtils} from "/src/helpers/utils.js"
import {useScheduler} from "/src/helpers/scheduler.js"

const Status = {
    ANIMATING: "animating",
    SHOWN: "shown",
    HIDING: "hiding",
    HIDDEN: "hidden"
}

const SCHEDULER_TAG = 'fs-loader'

function Preloader({children}) {
    const utils = useUtils()
    const scheduler = useScheduler()

    const [visible, setVisible] = useState(false)
    const [settings, setSettings] = useState(null)
    const [contentVisible, setContentVisible] = useState(false)
    const [progress, setProgress] = useState(0)
    const [status, setStatus] = useState(Status.ANIMATING)

    const progressRef = useRef(0)
    const isHidingRef = useRef(false)

    const title = settings?.preloader.title || ''
    const subtitle = settings?.preloader.subtitle || ''

    useEffect(() => {
        const settingsPath = utils.resolvePath('/data/settings.json')
        fetch(settingsPath)
            .then(r => r.json())
            .then(json => {
                setSettings(json)
            })
            .catch(() => {
                _skip()
            })

        return () => {
            scheduler.clearAllWithTag(SCHEDULER_TAG)
        }
    }, [])

    useEffect(() => {
        if(!settings)
            return

        const preloaderEnabled = settings['preloader'].enabled
        setVisible(preloaderEnabled)

        if(!preloaderEnabled) {
            _skip()
            return
        }

        _startLoadingAnimation()
    }, [settings])

    const _startLoadingAnimation = () => {
        scheduler.clearAllWithTag(SCHEDULER_TAG)
        progressRef.current = 0
        isHidingRef.current = false
        setProgress(0)
        setVisible(true)

        // Reveal preloader card smoothly
        scheduler.schedule(() => {
            setContentVisible(true)
        }, 50, SCHEDULER_TAG)

        // Mount children early so images begin loading and contribute to progress
        scheduler.schedule(() => {
            setStatus(Status.SHOWN)
            utils.addClassToBody('body-with-image')
        }, 200, SCHEDULER_TAG)

        const startTime = Date.now()
        const minDisplayMs = 1100
        const maxFallbackMs = 4500

        scheduler.interval(() => {
            if(isHidingRef.current)
                return

            const elapsed = Date.now() - startTime
            const images = Array.from(document.querySelectorAll('img'))
            const totalImages = images.length
            const loadedImages = images.filter(img => img.complete).length
            const imageRatio = totalImages > 2 ? loadedImages / totalImages : 0

            const allLoaded = totalImages > 2 && utils.didLoadAllImages()
            const timedOut = elapsed >= maxFallbackMs
            const canFinish = (allLoaded || timedOut) && elapsed >= minDisplayMs

            // Calculate smooth target percentage
            let target
            if(canFinish) {
                target = 100
            }
            else {
                const timeProgress = Math.min(88, (elapsed / minDisplayMs) * 84)
                const assetProgress = imageRatio * 94
                target = Math.min(94, Math.max(timeProgress, assetProgress))
            }

            const current = progressRef.current
            const step = canFinish
                ? Math.max(3, (100 - current) * 0.35)
                : Math.max(0.8, (target - current) * 0.22)

            const next = Math.min(100, current + step)
            progressRef.current = next
            setProgress(Math.round(next))

            if(next >= 99.5 && canFinish) {
                progressRef.current = 100
                setProgress(100)
                isHidingRef.current = true
                scheduler.clearAllWithTag(SCHEDULER_TAG)

                // Briefly hold at 100% so visitors clearly see completion
                scheduler.schedule(() => {
                    _hide()
                }, 280, SCHEDULER_TAG)
            }
        }, 30, SCHEDULER_TAG)
    }

    const _hide = () => {
        scheduler.clearAllWithTag(SCHEDULER_TAG)
        setStatus(Status.HIDING)
        scheduler.schedule(() => {
            setStatus(Status.HIDDEN)
            setVisible(false)
        }, 400, SCHEDULER_TAG)
    }

    const _skip = () => {
        utils.addClassToBody('body-with-image')
        scheduler.clearAllWithTag(SCHEDULER_TAG)
        setStatus(Status.HIDDEN)
        setVisible(false)
    }

    const isComplete = progress >= 100

    return (
        <>
            {visible && (
                <div
                    className={`loader loader-${status === Status.ANIMATING || status === Status.SHOWN ? 'visible' : 'hidden'}`}
                    role="status"
                    aria-live="polite"
                    aria-label={`페이지 로딩 ${progress}%`}
                >
                    <div className={`loader-content text-white ${contentVisible ? 'loader-content-visible' : ''}`}>
                        <div className={`title-wrapper`}>
                            <img src={utils.resolvePath(`/images/svg/logo.svg`)}
                                 className={`logo me-3`}
                                 alt={`logo`}/>
                            <div className={`title-text`}>
                                <h5 dangerouslySetInnerHTML={{__html: title}}/>
                                <p className={`loader-subtitle`}
                                   dangerouslySetInnerHTML={{__html: subtitle}}/>
                            </div>
                        </div>

                        {/* Percentage Counter */}
                        <div className={`loader-percent-wrap ${isComplete ? 'is-complete' : ''}`}>
                            <span className={`loader-percent-number`}>{progress}</span>
                            <span className={`loader-percent-symbol`}>%</span>
                        </div>

                        {/* Filling Progress Bar */}
                        <div
                            className={`loader-progress-track`}
                            role="progressbar"
                            aria-valuenow={progress}
                            aria-valuemin={0}
                            aria-valuemax={100}
                        >
                            <div
                                className={`loader-progress-fill ${isComplete ? 'is-complete' : ''}`}
                                style={{width: `${progress}%`}}
                            >
                                <span className={`loader-progress-glow`}/>
                            </div>
                        </div>

                        <p className={`loader-status-text`}>
                            {isComplete ? '로딩 완료!' : '포트폴리오를 불러오는 중입니다...'}
                        </p>
                    </div>
                </div>
            )}

            {status !== Status.ANIMATING && (
                <>{children}</>
            )}
        </>
    )
}

export default Preloader
