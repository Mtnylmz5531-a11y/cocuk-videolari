#!/bin/bash
# Voice model (Kokoro-82M, Apache 2.0). Needs huggingface.co + us.aws.cdn.hf.co in the allowed websites.
mkdir -p /tmp/k && cd /tmp/k; B=https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/main
for u in tokenizer.json voices/am_michael.bin onnx/model.onnx; do f=$(basename $u); [ -s $f ] || curl -fsSL -m 900 -o $f $B/$u || { echo "FAIL $u"; exit 1; }; done
ls -l /tmp/k; python3 -c "import onnxruntime,scipy,numpy;print('ok')"; fc-list | grep -ciE "anton"
