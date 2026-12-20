---
title: "DeepSeek PR Review Agent"
description: "AI-powered CI/CD agent that reviews every pull request automatically."
tech: ["Python", "DeepSeek", "GitHub Actions", "Semgrep", "OSV.dev", "Slack", "PyGithub"]
repoUrl: "https://github.com/dilsharatharuka52-web/pr-review-agent"
diagram: "/images/projects/pr-review-agent.webp"
diagramAlt: "Architecture diagram: GitHub PR event triggers pr-analyze.yml, the DeepSeek orchestrator runs code review, security scan, release notes, and risk score tools, writes an analysis.json artifact, then pr-respond.yml posts a GitHub comment and sends a Slack alert for high-risk changes"
order: 1
sample: false
---

A DeepSeek-powered review agent that runs on GitHub pull requests and posts findings back as a PR comment, with an optional Slack alert for high-risk changes. A two-workflow split keeps secrets away from forked PRs: the analyze workflow runs without secrets and produces an artifact, and the respond workflow comments and alerts from that artifact.
