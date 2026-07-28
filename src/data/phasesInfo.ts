import { PhaseInfo } from "../types";

export const PHASES_INFO: PhaseInfo[] = [
  {
    id: 1,
    title: "Phase 1: Dataset Exploration",
    subtitle: "Carinthia Semiconductor SEM Dataset Inspection & Analysis",
    whyNeeded: "Understanding image dimensions, bit depth, grayscale intensity distribution, and pixel statistics is vital before feeding SEM data into deep neural networks to prevent saturation and vanishing gradients.",
    howItWorks: "Reads SEM images (e.g., Wafer Cross-sections, FinFET Fin Arrays, Contact Vias, Copper Interconnects), extracts metadata (width, height, channels, file size), computes pixel statistics (mean, std dev, min/max intensity), and plots grayscale histograms.",
    expectedOutput: "Image dimensions [512x512x1], bit depth (8-bit grayscale), mean pixel intensity ~128.4, std dev ~42.1, and rendered sample gallery with SEM scale reticle.",
    possibleErrors: [
      "FileNotFoundError: Carinthia SEM dataset path invalid or missing.",
      "UnidentifiedImageError: Non-standard 16-bit TIFF image format unsupported by default PIL/OpenCV loader."
    ],
    howToFix: [
      "Ensure images are placed in dataset/ directory or use cv2.imread(path, cv2.IMREAD_GRAYSCALE | cv2.IMREAD_ANYDEPTH) to handle 16-bit SEM files.",
      "Verify image paths with glob.glob(os.path.join(dataset_dir, '*'))"
    ]
  },
  {
    id: 2,
    title: "Phase 2: Preprocessing & Degradation Pipeline",
    subtitle: "Synthetic Noise Generation (Blur, Speckle, Resolution Loss)",
    whyNeeded: "Real paired clean/degraded SEM inspection data is scarce. Synthetic degradation allows us to create ground-truth pairs for supervised training.",
    howItWorks: "Sequentially applies Gaussian Blur (kernel 5x5, sigma 1.5), multiplicative Speckle Noise I_out = I + I * N(0, sigma^2), and spatial downsampling/upsampling to simulate electron beam defocus and scattering.",
    expectedOutput: "Paired clean ground-truth SEM images and synthetic degraded input images, normalized to range [0.0, 1.0], partitioned into Train (80%), Val (10%), and Test (10%) splits.",
    possibleErrors: [
      "ValueError: Image array value overflow (> 255) after adding multiplicative noise.",
      "Dimension mismatch when downsampling non-even image dimensions."
    ],
    howToFix: [
      "Apply np.clip(image, 0, 255).astype(np.uint8) immediately after adding noise.",
      "Resize images to powers of 2 (e.g. 512x512 or 256x256) prior to downsampling."
    ]
  },
  {
    id: 3,
    title: "Phase 3: Custom PyTorch Dataset & DataLoader",
    subtitle: "Dataset Class, Augmentations, Tensor Conversion & Batching",
    whyNeeded: "Efficient GPU memory management and multi-threaded data streaming require a custom PyTorch Dataset with on-the-fly degradation transforms.",
    howItWorks: "Inherits from torch.utils.data.Dataset. Overrides __len__ and __getitem__. Applies random spatial flips/rotations, scales intensity to [0,1], converts to shape [1, H, W] PyTorch FloatTensors, and feeds into DataLoader with pin_memory=True.",
    expectedOutput: "PyTorch FloatTensor batches of shape [B, 1, 512, 512] for degraded inputs and clean ground-truth targets.",
    possibleErrors: [
      "RuntimeError: Expected 4D tensor [B, C, H, W] but got 3D tensor.",
      "CUDA Out of Memory when batch_size is too large."
    ],
    howToFix: [
      "Use tensor.unsqueeze(0) to ensure single channel dimensions are explicitly retained.",
      "Reduce batch_size from 32 to 16 or 8 if GPU memory is limited."
    ]
  },
  {
    id: 4,
    title: "Phase 4: AI Model Architecture (DnCNN & SRCNN)",
    subtitle: "Modular PyTorch Architectures for Denoising & Super-Resolution",
    whyNeeded: "DnCNN removes high-frequency speckle noise via residual noise learning. SRCNN sharpens nanoscale edges and restores sub-pixel structural details.",
    howItWorks: "DnCNN uses 17 Conv + BatchNorm + ReLU layers predicting residual noise map R(y) ~ y - x. SRCNN uses a 3-stage Conv network (9x9 -> 5x5 -> 5x5) for sub-pixel feature reconstruction.",
    expectedOutput: "Modular model instances with ~558,401 trainable parameters (DnCNN) and ~57,000 parameters (SRCNN).",
    possibleErrors: [
      "RuntimeError: Weight tensor shapes do not match layer input channels.",
      "Vanishing gradients in deep 17-layer DnCNN without batch normalization."
    ],
    howToFix: [
      "Ensure in_channels=1 for grayscale SEM images across all Conv2d layers.",
      "Keep eps=1e-4 and momentum=0.9 in BatchNorm2d layers."
    ]
  },
  {
    id: 5,
    title: "Phase 5: Training Pipeline",
    subtitle: "Mixed Precision, Cosine Annealing, Checkpoints & Logging",
    whyNeeded: "Optimizes network parameters to minimize MSE loss between AI predictions and clean ground-truth SEM images.",
    howItWorks: "Uses AdamW optimizer with CosineAnnealingLR scheduler. Implements torch.cuda.amp.autocast for 2x faster GPU training. Saves best model weight checkpoints based on validation PSNR.",
    expectedOutput: "Training loss curve decreasing from 0.085 to 0.002, validation PSNR rising from 22.1 dB to 31.4 dB, saved weight file best_dncnn.pth.",
    possibleErrors: [
      "GradScaler error during CPU execution.",
      "Loss becomes NaN during early epochs due to high learning rate."
    ],
    howToFix: [
      "Wrap GradScaler with enabled=torch.cuda.is_available() condition.",
      "Lower initial learning rate to 1e-3 or 5e-4 and use gradient clipping."
    ]
  },
  {
    id: 6,
    title: "Phase 6: Quality Evaluation (PSNR, SSIM, MSE)",
    subtitle: "Quantitative Quality Benchmark & Structural Similarity Assessment",
    whyNeeded: "Proves mathematically that the AI model restores lost structural information and removes noise without introducing hallucinated artifacts.",
    howItWorks: "Computes MSE, PSNR in dB, and SSIM over 11x11 sliding windows. Generates a jet-colormap difference heatmap showing localized restoration error.",
    expectedOutput: "Average PSNR gain of +8.4 dB, SSIM improvement from 0.682 to 0.935, MSE reduction by 82%.",
    possibleErrors: [
      "ZeroDivisionError in PSNR when MSE is 0.",
      "SSIM data_range parameter mismatch."
    ],
    howToFix: [
      "Handle MSE < 1e-10 by capping PSNR at 99.99 dB.",
      "Pass data_range=1.0 for normalized tensors [0, 1] or data_range=255.0 for uint8."
    ]
  },
  {
    id: 7,
    title: "Phase 7: Prediction Pipeline (predict.py)",
    subtitle: "Standalone Single & Batch SEM Restoration Inference",
    whyNeeded: "Enables production deployment into automated semiconductor manufacturing yield inspection lines.",
    howItWorks: "Loads pre-trained PyTorch weight checkpoint, reads input images, executes PyTorch forward pass in eval mode with torch.no_grad(), and saves outputs.",
    expectedOutput: "Restored SEM images saved to outputs/ directory with execution time logged in milliseconds.",
    possibleErrors: [
      "KeyError: Missing state_dict keys during weight loading.",
      "Memory leak when processing large batch image directories."
    ],
    howToFix: [
      "Pass strict=False to load_state_dict or match model architecture exact class.",
      "Use torch.no_grad() and explicitly call torch.cuda.empty_cache() during batch processing."
    ]
  },
  {
    id: 8,
    title: "Phase 8: Streamlit Web UI Application",
    subtitle: "Interactive Industry Dashboard with Comparison Slider & Magnifier",
    whyNeeded: "Provides fab engineers and yield managers with an intuitive interface to upload, restore, zoom, compare, and analyze SEM inspection images.",
    howItWorks: "Built with Streamlit and CSS styling. Features live degradation controls, instant PyTorch neural network inference, comparison slider, zoom loupe, and downloadable PNG outputs.",
    expectedOutput: "Interactive web app running on port 3000 with real-time image rendering and PSNR/SSIM metrics badges.",
    possibleErrors: [
      "Streamlit duplicate key error in UI widgets.",
      "Memory saturation when re-loading PyTorch model on every slider drag."
    ],
    howToFix: [
      "Assign unique key parameters to Streamlit sliders and buttons.",
      "Use @st.cache_resource to keep PyTorch model loaded in memory."
    ]
  },
  {
    id: 9,
    title: "Phase 9: GitHub-Ready Codebase Structure",
    subtitle: "Production Repository Setup & One-Click ZIP Downloader",
    whyNeeded: "Ensures clean separation of concerns, modularity, and immediate submission readiness for the Applied Materials AI Hackathon.",
    howItWorks: "Organizes files into dataset/, models/, utils/, weights/, outputs/, app.py, train.py, predict.py, and packages them into downloadable ZIP using JSZip.",
    expectedOutput: "Clean folder hierarchy with full code files and downloadable Semiconductor-Restoration.zip archive.",
    possibleErrors: [
      "Missing __init__.py files in subdirectories breaking Python relative imports."
    ],
    howToFix: [
      "Include empty __init__.py files inside models/ and utils/ folders."
    ]
  },
  {
    id: 10,
    title: "Phase 10: Complete Hackathon Guide & Documentation",
    subtitle: "Installation, Execution Commands, Colab Setup & Judge Criteria",
    whyNeeded: "Equips the user with step-by-step instructions to run, present, and win the Applied Materials AI Hackathon.",
    howItWorks: "Provides README.md, requirements.txt, Google Colab Notebook, terminal run commands, and technical presentation talking points.",
    expectedOutput: "Complete, polished documentation ready for presentation and GitHub release.",
    possibleErrors: [
      "Incompatible package versions in requirements.txt on Colab or local systems."
    ],
    howToFix: [
      "Use flexible package version bounds (e.g., torch>=2.0.0) in requirements.txt."
    ]
  }
];
