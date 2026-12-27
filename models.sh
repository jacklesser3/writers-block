#!/bin/sh
set -eu
cd "$(dirname "$0")/site"
for name in all-MiniLM-L6-v2 whisper-tiny.en; do
  if [ "$name" = all-MiniLM-L6-v2 ]; then
    rev=751bff37182d3f1213fa05d7196b954e230abad9
    files="onnx/model_quantized.onnx"
  else
    rev=79fb389fc764e7c395bd330e9531d9d32ada7049
    files="preprocessor_config.json generation_config.json onnx/encoder_model_quantized.onnx onnx/decoder_model_merged_quantized.onnx"
  fi
  mkdir -p "models/Xenova/$name/onnx"
  for file in config.json tokenizer.json tokenizer_config.json $files; do
    echo "$name/$file"
    curl -fsSL --retry 3 "https://huggingface.co/Xenova/$name/resolve/$rev/$file" -o "models/Xenova/$name/$file"
  done
done
