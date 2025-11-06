import React, { useEffect, useRef, useState } from 'react'

/**
 * Robust WebcamMonitor:
 * - Dynamically loads MediaPipe CDN scripts if FaceMesh / Camera globals are missing
 * - Graceful error handling and console hints
 * - Same eye-openness & focus% logic as before
 */

const MEDIAPIPE_CAMERA_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js'
const MEDIAPIPE_FACEMESH_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js'

function loadScriptOnce(url) {
  return new Promise((resolve, reject) => {
    // If already loaded (script tag present or global defined), resolve quickly
    const already = Array.from(document.scripts).some(s => s.src && s.src.indexOf(url) !== -1)
    if (already) return resolve()
    const s = document.createElement('script')
    s.src = url
    s.async = true
    s.onload = () => resolve()
    s.onerror = (e) => reject(new Error(`Failed to load script ${url}`))
    document.head.appendChild(s)
  })
}

export default function WebcamMonitor({ onFocusUpdate }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const counterRef = useRef({ buffer: [], seen: 0, open: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let faceMesh = null
    let camera = null
    let mounted = true

    async function ensureMediaPipe() {
      // If FaceMesh/Camera already exist as globals, we can skip loading
      if (!(globalThis.FaceMesh && globalThis.Camera)) {
        try {
          // load camera_utils first (it registers Camera)
          await loadScriptOnce(MEDIAPIPE_CAMERA_URL)
          // load face_mesh next
          await loadScriptOnce(MEDIAPIPE_FACEMESH_URL)
        } catch (e) {
          throw e
        }
      }
      if (!globalThis.FaceMesh || !globalThis.Camera) {
        throw new Error('MediaPipe FaceMesh or Camera global not available after loading scripts.')
      }
    }

    async function start() {
      try {
        await ensureMediaPipe()

        const FaceMeshCtor = globalThis.FaceMesh
        const CameraCtor = globalThis.Camera
        if (!FaceMeshCtor || !CameraCtor) {
          throw new Error('FaceMesh/Camera constructors missing.')
        }

        faceMesh = new FaceMeshCtor({
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
        })
        faceMesh.setOptions({
          maxNumFaces: 1,
          refineLandmarks: true,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        })

        faceMesh.onResults(onResults)

        const videoElement = videoRef.current
        camera = new CameraCtor(videoElement, {
          onFrame: async () => {
            try {
              await faceMesh.send({ image: videoElement })
            } catch (err) {
              // ignore frame send errors
              // console.warn('frame send error', err)
            }
          },
          width: 640,
          height: 480
        })

        await camera.start()
        if (mounted) setLoading(false)
      } catch (err) {
        console.error('WebcamMonitor start error:', err)
        if (mounted) {
          setError(err.message || String(err))
          setLoading(false)
        }
      }
    }

    start()

    return () => {
      mounted = false
      try { camera?.stop() } catch (e) {}
      try { faceMesh?.close() } catch (e) {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function drawLandmarks(ctx, landmarks, w, h) {
    ctx.clearRect(0, 0, w, h)
    ctx.strokeStyle = 'rgba(59,130,246,0.9)'
    ctx.lineWidth = 1.5
    for (let i = 0; i < landmarks.length; i++) {
      const x = landmarks[i].x * w
      const y = landmarks[i].y * h
      ctx.beginPath()
      ctx.arc(x, y, 1.5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(255,255,255,0.9)'
      ctx.fill()
    }
  }

  function eyeOpenState(landmarks) {
    try {
      const lhUp = landmarks[159]
      const lhDown = landmarks[145]
      const rhUp = landmarks[386]
      const rhDown = landmarks[374]
      const dist = (a, b) => Math.hypot((a.x - b.x), (a.y - b.y))
      const left = dist(lhUp, lhDown)
      const right = dist(rhUp, rhDown)
      const leftCheek = landmarks[33]
      const rightCheek = landmarks[263]
      const faceWidth = dist(leftCheek, rightCheek) || 0.001
      return { leftScore: left / faceWidth, rightScore: right / faceWidth }
    } catch (e) {
      return { leftScore: 0, rightScore: 0 }
    }
  }

  function onResults(results) {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!canvas || !video) return
    const ctx = canvas.getContext('2d')
    canvas.width = video.videoWidth || 640
    canvas.height = video.videoHeight || 480

    if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
      const lm = results.multiFaceLandmarks[0]
      drawLandmarks(ctx, lm, canvas.width, canvas.height)

      const { leftScore, rightScore } = eyeOpenState(lm)
      const eyeThreshold = 0.017
      const leftOpen = leftScore > eyeThreshold
      const rightOpen = rightScore > eyeThreshold
      const frameValue = ((leftOpen ? 1 : 0) + (rightOpen ? 1 : 0)) / 2

      const buf = counterRef.current.buffer
      buf.push(frameValue)
      if (buf.length > 40) buf.shift()
      const sum = buf.reduce((a, b) => a + b, 0)
      const focusPercent = (sum / buf.length) * 100

      counterRef.current.seen += 1
      if (frameValue > 0) counterRef.current.open += 1

      if (typeof onFocusUpdate === 'function') onFocusUpdate(focusPercent, true)
    } else {
      // no face
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const buf = counterRef.current.buffer
      buf.push(0)
      if (buf.length > 40) buf.shift()
      const sum = buf.reduce((a, b) => a + b, 0)
      const focusPercent = (sum / buf.length) * 100
      if (typeof onFocusUpdate === 'function') onFocusUpdate(focusPercent, false)
    }
  }

  return (
    <div>
      <div className="video-wrap card" style={{ padding: 0 }}>
        <video id="input_video" ref={videoRef} autoPlay playsInline muted />
        <canvas id="overlay" ref={canvasRef} />
      </div>

      <div style={{ marginTop: 8 }} className="small">
        {loading && !error && 'Loading face model... this may take a second.'}
        {error && <span style={{ color: '#ffcccb' }}>Error: {error}. Check console & network tab.</span>}
        {!loading && !error && 'Tip: allow the camera and sit 40–80cm from the screen. Lighting helps accuracy.'}
      </div>
    </div>
  )
}
