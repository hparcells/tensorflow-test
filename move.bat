@echo off

md alignment
md color
md debris
md defocus
md focus

for %%f in (*Alignment*) do (
    echo %%f
    move "%%f" alignment\%%f
)
for %%f in (*Color*) do (
    echo %%f
    move "%%f" color\%%f
)
for %%f in (*Debris*) do (
    echo %%f
    move "%%f" debris\%%f
)
for %%f in (*Defocus*) do (
    echo %%f
    move "%%f" defocus\%%f
)
for %%f in (*Focus*) do (
    echo %%f
    move "%%f" focus\%%f
)
