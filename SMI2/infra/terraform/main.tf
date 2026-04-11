# AETHOS SOCIAL CLOUD v6.0 - Terraform Main Configuration
terraform {
  required_version = ">= 1.5.0"
  
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    google = {
      source  = "hashicorp/google"
      version = "~> 5.0"
    }
    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.23"
    }
    helm = {
      source  = "hashicorp/helm"
      version = "~> 2.11"
    }
  }
  
  backend "s3" {
    bucket = "aethos-terraform-state"
    key    = "production/terraform.tfstate"
    region = "us-east-1"
  }
}

provider "aws" {
  region = var.aws_region
  
  default_tags {
    tags = {
      Project     = "Aethos Social Cloud"
      Version     = "6.0"
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}

provider "google" {
  project = var.gcp_project_id
  region  = var.gcp_region
}

# EKS Cluster for AWS
resource "aws_eks_cluster" "aethos" {
  name     = "aethos-${var.environment}"
  role_arn = aws_iam_role.aethos_eks.arn
  version  = "1.28"
  
  vpc_config {
    subnet_ids         = aws_subnet.aethos[*].id
    endpoint_private_access = true
    endpoint_public_access  = true
  }
  
  enabled_cluster_log_types = ["api", "audit", "authenticator"]
  
  tags = {
    Name = "aethos-eks-cluster"
  }
}

# Node Group
resource "aws_eks_node_group" "aethos_nodes" {
  cluster_name    = aws_eks_cluster.aethos.name
  node_group_name = "aethos-node-group"
  node_role_arn   = aws_iam_role.aethos_nodes.arn
  subnet_ids      = aws_subnet.aethos[*].id
  
  instance_types = ["m5.2xlarge", "m5.4xlarge"]
  
  scaling_config {
    desired_size = 5
    max_size     = 20
    min_size     = 3
  }
  
  update_config {
    max_unavailable = 1
  }
  
  tags = {
    Name = "aethos-node-group"
  }
}

# RDS PostgreSQL
resource "aws_db_instance" "aethos_db" {
  identifier        = "aethos-db-${var.environment}"
  engine            = "postgres"
  engine_version    = "15.4"
  instance_class    = "db.r6g.xlarge"
  allocated_storage = 100
  storage_encrypted = true
  
  db_name  = "aethos"
  username = var.db_username
  password = var.db_password
  
  vpc_security_group_ids = [aws_security_group.aethos_db.id]
  db_subnet_group_name   = aws_db_subnet_group.aethos.name
  
  backup_retention_period = 30
  backup_window          = "03:00-04:00"
  maintenance_window     = "Mon:04:00-Mon:05:00"
  
  multi_az               = true
  auto_minor_version_upgrade = true
  
  tags = {
    Name = "aethos-postgresql"
  }
}

# ElastiCache Redis
resource "aws_elasticache_cluster" "aethos_redis" {
  cluster_id           = "aethos-redis-${var.environment}"
  engine               = "redis"
  node_type            = "cache.r6g.large"
  num_cache_nodes      = 3
  parameter_group_name = "default.redis7"
  port                 = 6379
  subnet_group_name    = aws_elasticache_subnet_group.aethos.name
  security_group_ids   = [aws_security_group.aethos_redis.id]
  
  tags = {
    Name = "aethos-redis"
  }
}

# MSK Kafka
resource "aws_msk_cluster" "aethos_kafka" {
  cluster_name           = "aethos-kafka-${var.environment}"
  kafka_version          = "3.5.1"
  number_of_broker_nodes = 3
  
  broker_node_group_info {
    instance_type   = "kafka.m5.large"
    ebs_volume_size = 100
    client_subnets  = aws_subnet.aethos[*].id
    security_groups = [aws_security_group.aethos_kafka.id]
  }
  
  encryption_info {
    encryption_at_rest_kms_key_arn = aws_kms_key.aethos.arn
    
    encryption_in_transit_client_broker = "TLS_PLAINTEXT"
    encryption_in_transit_in_cluster    = true
  }
  
  tags = {
    Name = "aethos-kafka"
  }
}
