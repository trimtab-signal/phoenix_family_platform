$env:API_BACKEND = 'http://127.0.0.1:18000'
$env:PORT = '5001'
$env:INJECT_TEST_TOGGLE = '1'
cd $PSScriptRoot
node server.js
