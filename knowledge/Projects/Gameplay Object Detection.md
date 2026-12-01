---
title: Gameplay object detection and tracking
category: project
evidence: implemented_project
updated: 2026-11-30
---

# Gameplay object detection and tracking

This was an experiment at Parentof to explore object detection in gameplay footage. Felix labelled about 100 images, trained a basic YOLOv8 model, and used OpenCV and DeepSORT for video processing and tracking detections across frames. The workflow produced an annotated video and tracking/summary outputs. It was not deployed.

Detection identifies bounding boxes and classes in individual frames. Tracking associates detections over time to maintain identities and derive information about an object's presence or movement.

The repository contains training and inference scripts and trained model artifacts. It is evidence of building a computer-vision workflow, rather than an independently validated production detector.

The saved dataset configuration points both training and validation at the training-image directory. Consequently, metrics from that configuration do not establish performance on unseen images. An independent validation split is needed before quoting generalization results.

Relevant technologies are Python, Ultralytics YOLO, OpenCV, and DeepSORT. The available record does not establish edge deployment, production scale, or a formal comparison with other detectors.
