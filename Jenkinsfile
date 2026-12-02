pipeline {
    agent any

    environment {
        IMAGE_NAME = 'localhost/portfolio-me'
        CONTAINER_NAME = 'portfolio-web'
        HOST_PORT = '3001'
        NEXT_TELEMETRY_DISABLED = '1'
    }

    stages {
        stage('1. Checkout Code') {
            steps {
                echo 'Fetching latest source code from GitHub...'
                checkout scm
            }
        }

        stage('2. Build Container Image') {
            steps {
                echo "Building Podman image: ${IMAGE_NAME}:${BUILD_NUMBER}..."
                sh "podman build -t ${IMAGE_NAME}:${BUILD_NUMBER} -t ${IMAGE_NAME}:latest ."
            }
        }

        stage('3. Stop & Remove Old Container') {
            steps {
                echo 'Stopping and removing existing container if running...'
                sh """
                    podman stop ${CONTAINER_NAME} || true
                    podman rm ${CONTAINER_NAME} || true
                """
            }
        }

        stage('4. Deploy New Container') {
            steps {
                echo 'Starting new portfolio container on port 3001...'
                sh """
                    podman run -d \
                        --name ${CONTAINER_NAME} \
                        --restart unless-stopped \
                        -p ${HOST_PORT}:3000 \
                        --env-file /var/lib/jenkins/portfolio.env \
                        ${IMAGE_NAME}:latest
                """
            }
        }

        stage('5. Cleanup Unused Images') {
            steps {
                echo 'Pruning dangling images...'
                sh 'podman image prune -f'
            }
        }
    }

    post {
        success {
            echo "SUCCESS: Portfolio deployed cleanly on http://localhost:${HOST_PORT}"
        }
        failure {
            echo 'FAILURE: Pipeline failed! Check console logs above.'
        }
    }
}