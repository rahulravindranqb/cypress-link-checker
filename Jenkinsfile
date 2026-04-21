pipeline {
    agent any

    parameters {
        choice(name: 'TEST_TYPE', choices: ['Broken Links', 'Sitemap'], description: 'Select test')
        choice(name: 'ENVIRONMENT', choices: ['QA', 'Staging', 'Prod'], description: 'Select environment')
    }

    environment {
        QA_URL = "https://the-internet.herokuapp.com"
        STAGING_URL = "https://the-internet.herokuapp.com"
        PROD_URL = "https://the-internet.herokuapp.com"

        EMAIL_USER = credentials('email-user')
        EMAIL_PASS = credentials('email-pass')
    }

    stages {

        stage('Initialize') {
            steps {
                echo "Test: ${params.TEST_TYPE}"
                echo "Env: ${params.ENVIRONMENT}"

                sh 'rm -rf cypress/reports || true'
                sh 'mkdir -p cypress/reports'
                sh 'npm install'
            }
        }

        stage('Execute Tests') {
            steps {
                script {

                    // ✅ Select spec file
                    def specFile = params.TEST_TYPE == 'Broken Links' 
                        ? "cypress/e2e/LinkChecker.cy.js" 
                        : "cypress/e2e/sitemap-check.cy.js"

                    // ✅ FIXED baseUrl mapping
                    def baseUrl = params.ENVIRONMENT == 'QA' ? env.QA_URL :
                                  params.ENVIRONMENT == 'Staging' ? env.STAGING_URL :
                                  env.PROD_URL

                    if (!baseUrl) {
                        error "❌ Base URL not set"
                    }

                    echo "Running ${specFile} on ${baseUrl}"

                    // ✅ Pass env variables correctly
                    sh """
                    BASE_URL=${baseUrl} \
                    EMAIL_USER=${env.EMAIL_USER} \
                    EMAIL_PASS=${env.EMAIL_PASS} \
                    npx cypress run --spec ${specFile}
                    """
                }
            }
        }
    }

    post {
        always {
            archiveArtifacts artifacts: 'cypress/reports/*.xlsx', allowEmptyArchive: true
        }
    }
}