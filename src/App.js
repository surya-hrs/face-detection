import React, { useRef, useState, useEffect } from 'react';
import './App.css';
import * as tf from '@tensorflow/tfjs';
import * as facemesh from '@tensorflow-models/facemesh';
import Webcam from 'react-webcam';
import { drawMesh } from './utilities';

function App() {
  // set up webcam
  const webcamRef = useRef(null);
  const canvasRef = useRef(null);
  const [positionFace, setPositionFace] = useState();
  const [dataFace, setDataFace] = useState();

  const [centerPosition, setCenterPosition] = useState(false);
  const [leftPosition, setLeftPosition] = useState(false);
  const [rightPosition, setRightPosition] = useState(false);

  useEffect(() => {
    console.log('cek data', dataFace);

    if (dataFace) {
      const leftCheekZ = Math.round(dataFace[0]?.annotations?.leftCheek[0][2]);

      if (!centerPosition && leftCheekZ >= -3 && leftCheekZ <= 3) {
        setCenterPosition(true);
      }

      if (!leftPosition && leftCheekZ >= 20 && leftCheekZ <= 25) {
        setLeftPosition(true);
      }

      if (!rightPosition && leftCheekZ >= -25 && leftCheekZ <= -20) {
        setRightPosition(true);
      }
    }
  }, [dataFace, centerPosition, leftPosition, rightPosition]);

  // load facemesh
  const runFacemesh = async () => {
    const net = await facemesh.load({
      inputResolution: { width: 640, height: 480 }, scale: 0.8
    });
    setInterval(() => {
      detect(net);
    }, 100);
  }

  // Detect function
  const detect = async (net) => {
    if (
      typeof webcamRef.current !== "undefined" &&
      webcamRef.current !== null &&
      webcamRef.current.video.readyState === 4
    ) {
      // Get video properties
      const video = webcamRef.current.video;
      const videoWidth = webcamRef.current.video.videoWidth;
      const videoHeight = webcamRef.current.video.videoHeight;

      // Set video width
      webcamRef.current.video.width = videoWidth;
      webcamRef.current.video.height = videoHeight;

      // Set canvas width
      canvasRef.current.width = videoWidth;
      canvasRef.current.height = videoHeight;

      // Make detections
      const face = await net.estimateFaces(video);
      setDataFace(face); // Store face data in state
      // console.log('leftCheek', face[0]?.annotations?.leftCheek[0]);

      if (face[0]?.faceInViewConfidence >= 0.9) {
        console.log('Lighting is good and face detection is clear');
      } else {
        console.log('Lighting might be poor or face detection is unclear');
      }

      // Get canvas context for drawing
      const ctx = canvasRef.current.getContext("2d");
      drawMesh(face, ctx);
    }
  }

  useEffect(() => {
    runFacemesh();
  }, []);

  return (
    <div className="App">
      <p>posis: {dataFace ? Math.round(dataFace[0]?.annotations?.leftCheek[0][2]) : 'Loading...'}</p>
      <p>noseTip: {dataFace ? Math.round(dataFace[0]?.annotations?.noseTip[0][2]) : 'Loading...'}</p>
      <p>faceInViewConfidence: {dataFace ? Math.round(dataFace[0]?.faceInViewConfidence) : 'Loading...'}</p>
      <p>center:{centerPosition ? 'true' : 'false'} left: {leftPosition ? 'true' : 'false'} right: {rightPosition ? 'true' : 'false'}</p>
      <header className="App-header">
        <Webcam
          ref={webcamRef}
          style={{
            position: 'absolute',
            marginLeft: 'auto',
            marginRight: 'auto',
            left: 0,
            right: 0,
            textAlign: 'center',
            zIndex: 9,
            width: 640,
            height: 480,
          }}
        />

        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            marginLeft: 'auto',
            marginRight: 'auto',
            left: 0,
            right: 0,
            textAlign: 'center',
            zIndex: 9,
            width: 640,
            height: 480,
          }}
        > </canvas>

      </header>
    </div>

  );
}

export default App;
