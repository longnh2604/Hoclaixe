@echo off
chcp 65001 > nul
title Phần mềm Ôn thi Bằng lái xe B1 - 600 câu hỏi
color 0b

echo ======================================================================
echo    KHỞI ĐỘNG PHẦN MỀM ÔN THI SÁT HẠCH LÁI XE B1 (600 CÂU MỚI NHẤT)
echo ======================================================================
echo.

where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] Đã tìm thấy Python. Đang khởi chạy máy chủ cục bộ và mở trình duyệt...
    python server.py
) else (
    echo [!] Không tìm thấy Python. Đang mở trực tiếp file index.html qua trình duyệt...
    start index.html
    echo.
    echo Ứng dụng đã được mở trong trình duyệt của bạn!
    pause
)
