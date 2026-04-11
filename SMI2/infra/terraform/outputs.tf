# AETHOS SOCIAL CLOUD v6.0 - Terraform Outputs

output "eks_cluster_endpoint" {
  description = "EKS cluster endpoint"
  value       = aws_eks_cluster.aethos.endpoint
}

output "eks_cluster_name" {
  description = "EKS cluster name"
  value       = aws_eks_cluster.aethos.name
}

output "eks_cluster_arn" {
  description = "EKS cluster ARN"
  value       = aws_eks_cluster.aethos.arn
}

output "eks_oidc_provider" {
  description = "EKS OIDC provider URL"
  value       = aws_eks_cluster.aethos.identity[0].oidc[0].issuer
}

output "rds_endpoint" {
  description = "RDS PostgreSQL endpoint"
  value       = aws_db_instance.aethos_db.endpoint
}

output "rds_port" {
  description = "RDS PostgreSQL port"
  value       = aws_db_instance.aethos_db.port
}

output "redis_endpoint" {
  description = "Redis cluster endpoint"
  value       = aws_elasticache_cluster.aethos_redis.cache_nodes[0].address
}

output "redis_port" {
  description = "Redis port"
  value       = aws_elasticache_cluster.aethos_redis.port
}

output "kafka_brokers" {
  description = "MSK Kafka broker endpoints"
  value       = aws_msk_cluster.aethos_kafka.bootstrap_brokers
}

output "vpc_id" {
  description = "VPC ID"
  value       = aws_vpc.aethos.id
}

output "security_group_id" {
  description = "Main security group ID"
  value       = aws_security_group.aethos.id
}

output "cluster_autoscaling_config" {
  description = "Cluster autoscaling configuration"
  value = {
    min_nodes = 3
    max_nodes = 20
    desired   = 5
  }
}

output "monitoring_dashboard_url" {
  description = "CloudWatch dashboard URL"
  value       = "https://console.aws.amazon.com/cloudwatch/home?region=${var.aws_region}#dashboards:name=aethos-${var.environment}"
}
