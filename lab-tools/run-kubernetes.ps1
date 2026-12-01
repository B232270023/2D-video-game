$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $args[0]
$labWork = 'D:\process\2D-video-game\evidence'
$labDeployment = Join-Path $labWork 'deployment-output.txt'
$labHealing = Join-Path $labWork 'self-healing-output.txt'

function Write-LabOutput {
    param([string]$OutputFile, [string[]]$CommandArgs)
    ('$ kubectl ' + ($CommandArgs -join ' ')) | Tee-Object -FilePath $OutputFile -Append
    kubectl @CommandArgs 2>&1 | ForEach-Object { $_.ToString() } | Tee-Object -FilePath $OutputFile -Append
    if ($LASTEXITCODE -ne 0) { throw "kubectl failed with exit code $LASTEXITCODE" }
}

minikube -p lab9 image load video-game-labs:1.0
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
Set-Content -LiteralPath $labDeployment -Value ''
Write-LabOutput $labDeployment @('--context', 'lab9', 'get', 'nodes')
Write-LabOutput $labDeployment @('--context', 'lab9', 'apply', '-f', 'deployment.yaml', '-f', 'service.yaml')
Write-LabOutput $labDeployment @('--context', 'lab9', 'rollout', 'status', 'deployment/video-game', '--timeout=180s')
Write-LabOutput $labDeployment @('--context', 'lab9', 'get', 'deployment,service,pods', '-l', 'app=video-game')

function Get-LabPods {
    $labJson = kubectl --context lab9 get pods -l app=video-game -o json
    if ($LASTEXITCODE -ne 0) { throw 'Failed to get Pod state' }
    ($labJson | ConvertFrom-Json).items
}

$labBefore = @(Get-LabPods)
if ($labBefore.Count -ne 3 -or ($labBefore | Where-Object { -not $_.status.containerStatuses[0].ready })) { throw 'Expected three ready Pods' }

Set-Content -LiteralPath $labHealing -Value ''
Write-LabOutput $labHealing @('--context', 'lab9', 'get', 'pods', '-l', 'app=video-game')
$labDeleted = $labBefore[0].metadata.name
Write-LabOutput $labHealing @('--context', 'lab9', 'delete', 'pod', $labDeleted)
$labDeadline = [datetime]::UtcNow.AddMinutes(3)
do {
    $labPending = @(Get-LabPods | Where-Object { -not $_.metadata.deletionTimestamp })
    if ($labPending.Count -eq 3 -and $labDeleted -notin $labPending.metadata.name) { break }
    if ([datetime]::UtcNow -gt $labDeadline) { throw 'Timed out waiting for the replacement Pod' }
    Start-Sleep -Seconds 1
} while ($true)
Write-LabOutput $labHealing @('--context', 'lab9', 'wait', '--for=condition=Ready', 'pod', '-l', 'app=video-game', '--timeout=180s')
Write-LabOutput $labHealing @('--context', 'lab9', 'get', 'pods', '-l', 'app=video-game')
$labAfter = @(Get-LabPods)
$labReplacement = @($labAfter | Where-Object { $_.metadata.uid -notin $labBefore.metadata.uid })
if ($labAfter.Count -ne 3 -or ($labAfter | Where-Object { -not $_.status.containerStatuses[0].ready }) -or $labDeleted -in $labAfter.metadata.name -or $labReplacement.Count -ne 1) {
    throw 'Expected one replacement and three ready Pods'
}
Write-Output "Verified replacement $($labReplacement[0].metadata.name) for $labDeleted"





