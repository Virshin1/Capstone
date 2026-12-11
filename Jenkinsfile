pipeline {
    agent any

    environment {
        AI_TUTOR_APP_DIR = "${WORKSPACE}/Ai-Tutor"
        npm_config_cache = "${WORKSPACE}/.npm-cache"
        CYPRESS_CACHE_FOLDER = "${WORKSPACE}/.cypress-cache"
    }

    options {
        skipDefaultCheckout(true)
        timestamps()
        disableConcurrentBuilds()
        timeout(time: 30, unit: 'MINUTES')
    }

    stages {
        stage('Install and build') {
            steps {
                script {
                    if (fileExists('/opt/homebrew/opt/node@22/bin/node')) {
                        env.PATH = "/opt/homebrew/opt/node@22/bin:/opt/homebrew/bin:${env.PATH}"
                    }
                }
                deleteDir()
                checkout scm
                dir('Ai-Tutor') {
                    sh 'npm ci'
                }
                dir('Ai-Tutor-QA') {
                    sh 'npm ci'
                    sh 'npm run qa:build-app'
                }
            }
        }

        stage('Quality assurance') {
            steps {
                dir('Ai-Tutor-QA') {
                    sh '''
                        mkdir -p qa/results
                        node qa/scripts/server.mjs > qa/results/fixture-server.log 2>&1 &
                        echo $! > qa/results/fixture-server.pid
                        for attempt in $(seq 1 30); do
                            if curl -fsS http://127.0.0.1:4180/api/sample | grep -q 'QA fixture connected'; then exit 0; fi
                            kill -0 "$(cat qa/results/fixture-server.pid)" || exit 1
                            sleep 1
                        done
                        exit 1
                    '''
                    catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') {
                        sh 'mvn -B -f qa/selenium/pom.xml clean test'
                    }
                    catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') {
                        sh '''
                            mkdir -p qa/results/cypress
                            bash -o pipefail -c 'npm run qa:cypress 2>&1 | tee qa/results/cypress/execution.log'
                        '''
                    }
                    catchError(buildResult: 'FAILURE', stageResult: 'FAILURE') {
                        sh 'bash qa/scripts/run-load.sh'
                    }
                }
            }
            post {
                always {
                    sh 'python3 Ai-Tutor-QA/qa/scripts/selenium-summary.py'
                    archiveArtifacts artifacts: 'Ai-Tutor-QA/qa/selenium/target/qa-report/**,Ai-Tutor-QA/qa/results/**/*.log,Ai-Tutor-QA/qa/results/**/*.png,Ai-Tutor-QA/qa/results/**/*.jtl,Ai-Tutor-QA/qa/results/jmeter/**/*-report/**', allowEmptyArchive: true
                    junit testResults: 'Ai-Tutor-QA/qa/selenium/target/surefire-reports/TEST-*.xml,Ai-Tutor-QA/qa/results/cypress/junit-*.xml', allowEmptyResults: true
                }
                cleanup {
                    sh '''
                        if [ -f Ai-Tutor-QA/qa/results/fixture-server.pid ]; then
                            kill "$(cat Ai-Tutor-QA/qa/results/fixture-server.pid)" 2>/dev/null || true
                            rm -f Ai-Tutor-QA/qa/results/fixture-server.pid
                        fi
                    '''
                }
            }
        }
    }
}
