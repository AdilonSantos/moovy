# Script PowerShell para filtrar logs [WEBHOOK] do backend
# Salve como: filtrar-logs-webhook.ps1

# Caminho do arquivo de log gerado pelo servidor
$logPath = "backend.log"

# Filtra e exibe apenas as linhas que contêm [WEBHOOK]
Select-String -Path $logPath -Pattern "\[WEBHOOK\]"

# Para rodar:
# 1. No terminal, rode o servidor redirecionando a saída para backend.log:
#    npm start | Tee-Object -FilePath backend.log
# 2. Após o pagamento, execute este script:
#    powershell -ExecutionPolicy Bypass -File filtrar-logs-webhook.ps1
# 3. Copie o resultado e cole aqui na conversa.
