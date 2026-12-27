# Forwards to video_tool.py so Windows gets the same finish gate.
python (Join-Path $PSScriptRoot "video_tool.py") @args
exit $LASTEXITCODE
