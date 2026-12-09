# Vlang Science — Official Portal & Documentation Hub

Source repository for [https://vlang-science.github.io](https://vlang-science.github.io), the official organization portal and integrated documentation hub for **Vlang Science**:

- **[VSL (V Scientific Library)](https://vlang-science.github.io/vsl/)** — High-performance scientific computing, BLAS/LAPACK, special functions, FFT, statistics, classical ML, and GPU compute backends (`Pure V`, `CBLAS`, `OpenCL/VCL`, `CUDA`, `Vulkan`).
- **[VTL (V Tensor Library)](https://vlang-science.github.io/vtl/)** — N-dimensional tensors, reverse-mode autograd, neural networks, VSL-backed linear algebra/FFT, NumPy/PyTorch parity, and CPU/CUDA/Vulkan paths.

## Architecture

- **Static Site:** [Astro 5](https://astro.build/) (`output: 'static'`, `trailingSlash: 'always'`, `build.format: 'directory'`) emitting pure static HTML/CSS to `dist/`.
- **Integrated API Docs:** `scripts/build-api-docs.mjs` stages `vsl` and `vtl` sources, strips non-library directories (`examples/`, `benchmarks/`, `tests/`, etc.), normalizes links, and runs `v doc -readme -m -f html -no-timestamp -theme-dir ./vdoc-theme` into `dist/vsl/api/` and `dist/vtl/api/`.
- **Verification:** `scripts/verify-site.mjs` validates internal links, anchors, assets, and `vdoc` outputs; `scripts/verify-browser.mjs` verifies desktop (`1440×900`) and mobile (`390×844`) rendering in headless Chromium via Playwright.

## Local Development

```sh
npm ci
npm run build:site
```

To build the complete site including `vsl` and `vtl` `v doc` API documentation (using local clones in `~/.vmodules/vsl` and `~/.vmodules/vtl` or custom `VSL_DIR`/`VTL_DIR` paths):

```sh
npm run build
npm run check:links
npm run check:browser
```

On local Linux machines, `scripts/build-api-docs.mjs` automatically checks for active `v` processes and runs `v doc` sequentially inside a memory-capped `systemd-run` scope (`MemoryMax=2G`, `MemorySwapMax=0`, `CPUQuota=150%`, `VJOBS=1`). Pass `--direct` or set `VDOC_DIRECT=1` on CI runners.
