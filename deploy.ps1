# Script de compilación y despliegue para JBoss EAP 7.2

$JBOSS_HOME = "C:\CUSCATLAN\jboss-eap-7.2"
$WAR_FILE = "target\ex183-lab.war"

Write-Host ">>> Compilando proyecto con Maven..." -ForegroundColor Cyan
mvn clean package

if ($LASTEXITCODE -ne 0) {
    Write-Host "Error en la compilación. Revisa los mensajes de error." -ForegroundColor Red
    exit 1
}

Write-Host ">>> Copiando WAR al directorio de despliegue de JBoss EAP 7.2..." -ForegroundColor Cyan
Copy-Item -Path $WAR_FILE -Destination "$JBOSS_HOME\standalone\deployments\" -Force

Write-Host ">>> Despliegue copiado exitosamente a: $JBOSS_HOME\standalone\deployments\" -ForegroundColor Green
Write-Host ">>> NOTA: Recuerda iniciar JBoss EAP con soporte de mensajería (JMS):" -ForegroundColor Yellow
Write-Host "    $JBOSS_HOME\bin\standalone.bat -c standalone-full.xml" -ForegroundColor White
