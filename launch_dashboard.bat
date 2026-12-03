@echo off
title ARISE // Routine & Placement OS
cd /d "%~dp0dashboard"
start "" "http://127.0.0.1:8765"
python server.py
