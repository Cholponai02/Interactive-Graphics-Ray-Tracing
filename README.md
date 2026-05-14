# GPU Ray Tracer - Interactive Graphics

This project is a software-based **Ray Tracer** implemented in **GLSL** that runs entirely on the GPU. It was developed as part of the Interactive Graphics course. The application supports three rendering modes: standard Rasterization, pure Ray Tracing, and a hybrid Rasterization + Ray Tracing mode.

## 🚀 Features

- **Analytic Ray-Sphere Intersection**: Efficient mathematical calculation of ray hits on spherical geometry.
- **Blinn-Phong Reflection Model**: Realistic shading with diffuse and specular components.
- **Dynamic Shadows**: Shadow rays are cast toward multiple point light sources to determine occlusion.
- **Recursive Reflections**: Support for multi-bounce reflections with configurable limits.
- **Hybrid Rendering**: Combines the speed of rasterization for primary visibility with the accuracy of ray tracing for secondary effects (shadows and reflections).
- **Environment Mapping**: Integration of cube maps for realistic background reflections.

## 🛠️ Technical Stack

- **Language:** GLSL (OpenGL Shading Language)
- **API:** WebGL
- **Frontend:** HTML5, JavaScript

## 📖 Implementation Details

### Shading Logic
The core shading is handled in the `Shade` function, which calculates:
- **Ambient Light**: Small constant term to prevent pitch-black shadows.
- **Diffuse (Lambert)**: Based on the angle between the surface normal and light direction.
- **Specular (Blinn-Phong)**: Calculated using the half-vector approach for smoother highlights.
- **Shadow Acne Prevention**: Implemented using a surface offset (EPSILON) along the normal.

### Ray Tracing Loop
The `RayTracer` function manages the iterative reflection loop. It calculates the reflected direction using the `reflect` intrinsic and accumulates color based on the material's specular coefficient ($k_s$).

## 🎮 How to Use
1. Open `project4.html` in any modern web browser.
2. Use the radio buttons to switch between **Rasterization**, **Ray Tracing**, and **Hybrid** modes.
3. Adjust the **Bounce Limit** to see how reflections depth affects the scene.
4. (Developer Tip) Press **F4** to hot-reload the shader code without refreshing the page.

---
*Developed as part of the AI & Robotics Master's program at Sapienza University of Rome.*
