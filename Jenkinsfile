pipeline {
    agent any

    environment {
        IMAGE_NAME = 'rashedmojammel/portfolio-me'
        CONTAINER_NAME = 'portfolio-web'
        HOST_PORT = '3000'
        NEXT_TELEMETRY_DISABLED = '1'
    }

    stages {
        stage('1. Checkout Code') {
            steps {
                echo 'Fetching latest source code from GitHub...'
                checkout scm
            }
        }

        stage('2. Build Docker Image') {
            steps {
                echo "Building Docker image: ${IMAGE_NAME}:${BUILD_NUMBER}..."
                sh "docker build -t ${IMAGE_NAME}:${BUILD_NUMBER} -t ${IMAGE_NAME}:latest ."
            }
        }

        stage('3. Stop & Remove Old Container') {
            steps {
                echo 'Stopping and removing existing container if running...'
                sh """
                    docker stop ${CONTAINER_NAME} || true
                    docker rm ${CONTAINER_NAME} || true
                """
            }
        }

        stage('4. Deploy New Container') {
            steps {
                echo 'Starting new portfolio container...'
                sh """
                    docker run -d \
                        --name ${CONTAINER_NAME} \
                        --restart unless-stopped \
                        -p ${HOST_PORT}:3000 \
                        --env-file /var/jenkins_home/portfolio.env \
                        ${IMAGE_NAME}:latest
                """
            }
        }

        stage('5. Cleanup Unused Images') {
            steps {
                echo 'Pruning dangling Docker images...'
                sh 'docker image prune -f'
            }
        }
    }

    post {
        success {
            echo "SUCCESS: Portfolio deployed cleanly on port ${HOST_PORT}!"
        }
        failure {
            echo 'FAILURE: Pipeline failed! Check console logs above.'
        }
    }
}