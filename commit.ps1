# Script de Commit Git - Multsystems
Write-Host ""
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "        GIT COMMIT - MULTSYSTEMS        " -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

if (-not (Test-Path ".git")) {
    Write-Host "Erro: Nao esta em um repositorio Git!" -ForegroundColor Red
    exit 1
}

Write-Host "Status do repositorio:" -ForegroundColor Yellow
Write-Host ""
git status --short
Write-Host ""

$commitMessage = Read-Host "Digite a mensagem do commit"

if ([string]::IsNullOrWhiteSpace($commitMessage)) {
    Write-Host "Erro: Mensagem de commit nao pode estar vazia!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Adicionando arquivos..." -ForegroundColor Yellow
git add .

if ($LASTEXITCODE -ne 0) {
    Write-Host "Erro ao adicionar arquivos!" -ForegroundColor Red
    exit 1
}

Write-Host "OK - Arquivos adicionados" -ForegroundColor Green
Write-Host ""

Write-Host "Fazendo commit..." -ForegroundColor Yellow
git commit -m "$commitMessage"

if ($LASTEXITCODE -ne 0) {
    Write-Host "Erro ao fazer commit!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "OK - Commit realizado com sucesso!" -ForegroundColor Green
Write-Host "Mensagem: $commitMessage" -ForegroundColor Green
Write-Host ""

$push = Read-Host "Deseja fazer push agora? (S/N)"

if ($push -eq "S" -or $push -eq "s") {
    Write-Host ""
    Write-Host "Fazendo push..." -ForegroundColor Yellow
    git push
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "OK - Push realizado com sucesso!" -ForegroundColor Green
    } else {
        Write-Host "Erro ao fazer push!" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "Push cancelado. Execute 'git push' manualmente quando desejar." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "          OPERACAO CONCLUIDA            " -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""
