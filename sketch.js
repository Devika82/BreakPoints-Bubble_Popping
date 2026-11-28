//constant global variables
const videoW = 640;
const videoH = 360;
const camIndx = 0;
const mirroring = true;
const rotation = 0; // in angles
const maxNumHands = 3;

//states global variables
var bpDisplays; 
let bubbles = [];
let popBubbles = [];

//initalizes the first bubbles
function createBubbles() {
  //makes sure bubbles aren't created on top of each other
 while (bubbles.length < 25) {
    let x = random(50, videoW - 50);
    let y = random(50, videoH - 50);
    let tooClose = false;

   for (let i = 0; i < bubbles.length; i++) {
     let distance = dist (bubbles[i].x, bubbles[i].y, x, y)
     if (distance < 60) {
       tooClose = true;
     }
   }

   //if they are not on top of each other, push the bubble
   if (!tooClose) {
    bubbles.push({
      x: x,
      y: y,
      size: 60,
      popped: false,
      popTime: 0
      });
    }
  }
}

function setup() {
  // instantiate a BPDisplays object to handle video processing
  // bpDisplays = new BPDisplays( initVideoInteraction, videoW, videoH, camIndx, mirroring ); 
  bpDisplays = new BPDisplaysHands(initVideoInteraction, videoW, videoH, camIndx, mirroring, rotation, maxNumHands);

  createCanvas(videoW, videoH);

  background(255, 255, 255);

  createBubbles();
}

function draw() {
  // clear background
  background(255, 255, 255);

  // if the video stream isn't set up yet, don't do anything
  if (!bpDisplays.isCaptureReady() ) return;

  displayHands();

  drawBubble();

  checkPop();
  
  respawnBubble();
}

//draws bubbles after they have popped and been respawned
function drawBubble() {
  //iterates through the bubbles
  //skips those that are currently popped so only unpopped bubbles get drawn
  for (let i = 0; i < bubbles.length; i++) {
    let bubble = bubbles[i];

    if (bubble.popped == true) {
      continue;
    }

    strokeWeight(2);
    fill(0, 190, 230);
    ellipse(bubble.x, bubble.y, bubble.size);
  }
}

//checks if a bubble has been popped
//and if it hasn't but should be, it pops it
function checkPop() {
  //make sure the hand is being noticed
  if (!bpDisplays.handResults) return;

  //take the hand placement you want (tip of the middle finger)
  if (bpDisplays.handResults.multiHandLandmarks) {
    for (const landmarks of bpDisplays.handResults.multiHandLandmarks) {
      let fingerX = landmarks[12].x * videoW;
      let fingerY = landmarks[12].y * videoH;

      //iterate through the bubbles
    for (let i = 0; i < bubbles.length; i++) {
        let bubble = bubbles[i];

      //if it's already popped, continue
        if (bubble.popped == true) {
          continue;
        }

      //find out the distance between the finger and bubble
        let distance = dist(fingerX, fingerY, bubble.x, bubble.y);

      //if it's close enough, consider the bubble popped
        if (distance < bubble.size/2) {
          bubble.popped = true;
          //set the time of pop to the current time
          bubble.popTime = millis();
        }
      }
    }
  }
}

//function to respawn popped bubbles so the game can continue infinitely
function respawnBubble() {
//look for popped bubbles 
for (let i = 0; i < bubbles.length; i++) {
  let bubble = bubbles[i];
  
  //if the bubble is popped, run the respawn code
  if (bubble.popped == true) {
    
    //Set a delay for respawn
    let elapsed = millis() - bubble.popTime;
    //check if the delay is over and if so, respawn
    if (elapsed > 1000) {
      
      //set up variables to make sure the bubble doesn't spawn on top of another bubble
      let tooClose = true;
      let x, y;
      
      //while it is on top of another bubble keep spawning new x and y coordinates
      while (tooClose == true) {
        x = random(50, videoW - 50);
        y = random(50, videoH - 50);
        tooClose = false;

        //iterate through the bubbles
        //so you can compare the current popped bubble to other bubbles
         for (let j = 0; j < bubbles.length; j++) {
           //if the bubble is currently popped, ignore it
           if (bubbles[j].popped == true) {
             continue;
           }

         //check the distance between bubbles
         //if it is too close then set that to true
         //new x and y coordinates will be made in the next iteration
         let distance = dist (bubbles[j].x, bubbles[j].y, x, y)
           if (distance < 60) {
             tooClose = true;
           }
         }
      }
      //once the x and y coordinates are good, respawn the bubble
      bubble.x = x,
      bubble.y = y,
      bubble.popped = false;
      }
    }
  }
}

//function to initialize video capture, and display it
function initVideoInteraction()
{  
  // put your main setup code here
  // use this to hide the capture later on (change to 0 to hide)...
  bpDisplays.capture.style('opacity',0.5)
  // bpDisplays.capture.hide();

  // bpDisplays.capture.position(0,videoH) //move the capture down

  // give the capture a custom ID (it defaults to "webcam")
  // bpDisplays.capture.id("myVideo"); 
}

//Code to displays the hands recorded by displaying every landmark
//as a strobing (random fill) circle.
//NOTE: coords are all in range between 0 and 1
function displayHands() {  
  //Don't do anything if the results are empty (nothing detected)
  if (!bpDisplays.handResults) return;

  //If there are results in the landmarks then let's go through them
  if (bpDisplays.handResults.multiHandLandmarks) {
    for (const landmarks of bpDisplays.handResults.multiHandLandmarks) {
      // GO through every landmark for this hand
      for (let i = 0; i < landmarks.length; i++) {
        // Draw a circle at the landmark
        //fill(random(255));
        strokeWeight(2);
        fill (167, 199, 231);
        ellipse(landmarks[i].x * videoW, landmarks[i].y * videoH, 20);
      }
    }
  }
}
