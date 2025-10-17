console.log(faceapi)

const run = async()=>{
    //we need to load our models
    //loading the models is going to use await
    const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
    })
    const videoFeedEl = document.getElementById("video-feed")
    videoFeedEl.srcObject = stream

    //we need to load our models

    await Promise.all([
        faceapi.nets.ssdMobilenetv1.loadFromUri('./models'),
        faceapi.nets.faceLandmark68Net.loadFromUri('./models'),
        faceapi.nets.faceRecognitionNet.loadFromUri('./models'),
        faceapi.nets.ageGenderNet.loadFromUri('./models'),
    ])

    const canvas = document.getElementById("canvas")
    canvas.style.left = videoFeedEl.offsetLeft
    canvas.style.top = videoFeedEl.offsetTop
    canvas.height = videoFeedEl.height
    canvas.width = videoFeedEl.width

    //we know who this is
    const refFace = await faceapi.fetchImage('https://wallpapers.com/images/hd/cristiano-ronaldo-pictures-du2swjslbmig23y6.jpg')

    //we gran the reference image, and hand it to detectAllFaces method
    let refFaceAIData = await faceapi.detectAllFaces(refFace).withFaceLandmarks().withFaceDescriptors().withAgeAndGender()

    let faceMatcher = new faceapi.FaceMatcher(refFaceAIData)

    //facial detection with points
    setInterval( async ()=>{
        //get the video feed and hand it to detectAllFaces method
        let faceAIData = await faceapi.detectAllFaces(videoFeedEl).withFaceLandmarks().withFaceDescriptors().withAgeAndGender()
        // console.log(faceAIData)


        //draw on our face/canvas
        //first, clear the canvas
        canvas.getContext('2d').clearRect(0,0,canvas.width, canvas.height)
        //draw our bounding box
        faceAIData = faceapi.resizeResults(faceAIData,videoFeedEl)
        faceapi.draw.drawDetections(canvas, faceAIData)
        faceapi.draw.drawFaceLandmarks(canvas, faceAIData)

        faceAIData.forEach(face=>{
        const {detection, descriptor} = face

        let label = faceMatcher.findBestMatch(descriptor).toString()
        console.log(label)
        let options = {label: "CR7"}
        if(label.includes("unknown")){
            options = {label: "Unknown subject..."}
        }

        const drawbox = new faceapi.draw.DrawBox(detection.box, options)
        drawbox.draw(canvas)
    })
    
    },200)

}

run()