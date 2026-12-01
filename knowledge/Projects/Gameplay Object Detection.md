---
title: My gameplay object detection experiment
category: project
evidence: implemented_project
updated: 2026-11-30
---

# My gameplay object detection experiment

At Parentof, I wanted to try computer vision on gameplay footage, so I made a small object-detection experiment. I labelled about 100 images and trained a basic YOLOv8 model. I then used OpenCV and DeepSORT to process video and follow detections across frames. My workflow produced an annotated video and tracking and summary outputs.

I did not deploy this experiment. It was an early attempt to understand how detection and tracking can work together, not a production system or a fully validated model.

Object detection finds objects in a single image and draws a box around each one. Tracking links detections across video frames so the system can follow an object over time.

The project files include training and inference scripts and saved model files. The dataset configuration points both training and validation to images from the training folder. Because of that, the recorded metrics do not tell me how well the model works on unseen images. I would need a separate validation set before making a claim about general performance.

I used Python, Ultralytics YOLO, OpenCV, and DeepSORT. I have not established edge deployment, production scale, or a formal comparison with other object detectors.
