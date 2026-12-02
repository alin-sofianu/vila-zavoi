import { useCallback, useEffect, useRef, useState } from 'react'

export function useHeroVideo(enabled) {
  const videoRef = useRef(null)
  const playbackRequested = useRef(true)
  const visible = useRef(false)
  const requestId = useRef(0)
  const mutedPreference = useRef(false)
  const [muted, setMuted] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const available = enabled && !failed

  const onVolumeChange = useCallback(() => {
    if (!videoRef.current) return
    mutedPreference.current = videoRef.current.muted
    setMuted(videoRef.current.muted)
  }, [])

  const requestPlayback = useCallback(async () => {
    const video = videoRef.current
    if (!video || !playbackRequested.current || !visible.current || document.hidden) return
    const id = ++requestId.current
    try {
      await video.play()
    } catch (error) {
      if (id !== requestId.current || error.name === 'AbortError') return
      // Audible autoplay is a request. If the browser rejects it, keep the
      // film moving silently and let the navbar offer a real unmute action.
      if (error.name === 'NotAllowedError' && !video.muted) {
        video.muted = true
        onVolumeChange()
        try {
          await video.play()
        } catch (fallbackError) {
          if (id !== requestId.current || fallbackError.name === 'AbortError') return
          playbackRequested.current = false
          setPlaying(false)
        }
      } else {
        playbackRequested.current = false
        setPlaying(false)
      }
    }
  }, [onVolumeChange])

  useEffect(() => {
    if (enabled) {
      playbackRequested.current = true
      setFailed(false)
    }
  }, [enabled])

  useEffect(() => {
    if (!available || !videoRef.current) return
    const video = videoRef.current
    video.muted = mutedPreference.current
    const syncPlayback = () => {
      const rect = (video.closest('.home-hero') || video).getBoundingClientRect()
      visible.current = rect.bottom > 0 && rect.top < window.innerHeight
      if (visible.current && !document.hidden && playbackRequested.current) {
        void requestPlayback()
      } else {
        requestId.current += 1
        video.pause()
      }
    }
    const observer = new IntersectionObserver(syncPlayback, { threshold: [0, 0.05] })
    observer.observe(video)
    document.addEventListener('visibilitychange', syncPlayback)
    syncPlayback()
    return () => {
      requestId.current += 1
      visible.current = false
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncPlayback)
      video.pause()
    }
  }, [available, requestPlayback])

  const toggleSound = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    video.muted = !video.muted
    onVolumeChange()
    if (!video.muted) {
      playbackRequested.current = true
      void requestPlayback()
    }
  }, [onVolumeChange, requestPlayback])

  const togglePlayback = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      playbackRequested.current = true
      void requestPlayback()
    } else {
      playbackRequested.current = false
      requestId.current += 1
      video.pause()
    }
  }, [requestPlayback])

  return {
    videoRef, available, muted, playing, toggleSound, togglePlayback, onVolumeChange,
    onPlay: () => setPlaying(true),
    onPause: () => setPlaying(false),
    onError: () => { setFailed(true); setPlaying(false) },
  }
}
