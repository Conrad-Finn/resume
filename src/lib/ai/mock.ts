/**
 * Mock 数据 — 基于真实场景生成
 *
 * JD 来源：商汤科技 FDE工程师（北京）· 从 Boss直聘 真实抓取
 * 简历来源：用户真实简历 v6（AI PM / 技术型 FDE 方向）
 * match_score 说明：65分——技术深度强（完整LLM链路），但缺RAG实战和商业驻场经验
 *
 * 用途：USE_MOCK=true 时返回此数据，供 UI 开发和 QA 验证使用
 */

import type { AnalysisResult } from '@/shared/types'

// ─── 真实 JD 文本（商汤科技 FDE工程师，北京，3-5年，Boss直聘截取）──────────

export const MOCK_JD = `一、核心定义
把顶尖工程师直接派驻客户现场，把通用大模型/AI产品，落地成客户业务能用、能产生价值的系统。
• 不是纯研发、不是纯咨询、不是纯实施，是三者混合。
• 口号：Eat pain, excrete product（消化业务痛点，产出可用产品）

二、AI 场景下 FDE 做什么（大模型时代）
1. 业务翻译：把客户"想做智能客服、智能投研、智能质检"这类模糊需求，转成可落地的AI方案。
2. 全栈交付：
   • 私有化部署大模型（Qwen、Llama、GLM 等）
   • 做 RAG、微调、提示词工程
   • 对接企业内部系统（ERP/CRM/数据库）
   • 写生产代码、做服务化、性能优化
3. 驻场迭代：长期在客户侧快速响应、持续交付

任职要求：
• 3-5年以上相关工作经验
• 熟悉大模型私有化部署（Ollama/vLLM/TensorRT-LLM）
• 有RAG系统实际搭建经验
• 熟悉企业系统集成（ERP/OA/CRM）
• 能用Python/Java/Go写生产代码`

// ─── 真实简历文本（用户 v6，精简版用于测试）──────────────────────────────

export const MOCK_RESUME = `技术栈：PyTorch · Transformers · TRL · Modal · llama.cpp · Python · TypeScript · Claude Code

项目一：OLMo3-190M 中文大语言模型——完整训练链路（2025.11-2026.05）
独立完成架构/数据/训练/SFT/部署全流程：手写RMSNorm、RoPE、SwiGLU FFN、GQA+QK-Norm等核心模块；
训练BPE分词器（8000词表）；在Modal H100完成预训练（约$36成本）；
SFT后部署为HuggingFace Gradio Space；实现KV Cache显存估算器（GQA vs MHA节省75%显存）；
调试CUDA assertion崩溃（token ID越界），定位并修复。

项目二：LLM横向评估框架（6模型×4题型×双轨设计）
独立设计：Qwen3/DeepSeek-R1/Kimi等6个模型 × MCQA/数学推理/幻觉检测/Agent 4类题型；
ThreadPoolExecutor并发+JSONL断点续跑；发现Kimi数学禁用CoT后跌80%（定量验证推理链依赖性）。

项目三：模型量化实验（Q2-Q8全档）
Q4_K_M帕累托最优（vs Q8：文件-50%/速度+30%/PPL损失2-3%）；
imatrix校准使PPL额外下降10-15%；封装quantlib.py+.meta.json保证复现性。

项目四：AI产品开发工作流（42COG方法论×Claude Code多会话）
构建30个可复用Skill；建立real.md→cog.md→spec→code完整链路；
设计agent-team多部门协作框架；冷启动方法论（L1→L4发布层次）。`

// ─── MOCK_ANALYSIS（基于真实 JD × 真实简历的人工标注结果）──────────────

export const MOCK_ANALYSIS: AnalysisResult = {
  success: true,
  matchScore: 65,
  highlights: [
    {
      point: '完整的LLM私有化部署链路——从模型架构手写到云端训练到HuggingFace部署，独立完成全流程',
      jdRequirement: '熟悉大模型私有化部署（vLLM/Ollama 等），能把通用大模型落地成客户业务系统',
    },
    {
      point: '显存优化与量化选型的量化能力——Q4_K_M帕累托最优分析、GQA节省75% KV Cache的数据支撑',
      jdRequirement: '性能优化；能给客户提供有数据支撑的方案选型建议，而不是"理论上可以"',
    },
    {
      point: '模糊需求翻译能力——LLM评估框架将"哪个模型好"转化为可执行的量化评估方案（6模型×4题型）',
      jdRequirement: '业务翻译：把客户模糊需求（"想做智能客服"）转成可落地的AI方案',
    },
    {
      point: '生产级工程习惯——JSONL断点续跑防成本损失、meta.json sidecar保证复现性、闸门变量防误扣费',
      jdRequirement: '写生产代码、做服务化；驻场迭代需要稳定可靠的工程交付',
    },
  ],
  gaps: [
    {
      requirement: 'RAG系统实际搭建经验（检索增强生成，含向量数据库、召回优化、重排序）',
      importance: 'high',
      suggestion: '可在项目四（AI产品开发工作流）中补充：在验证Skill库时搭建过基于embedding的知识检索原型，即使体量小，也能说明对RAG链路的理解；或单独做一个RAG mini项目作为第五个项目',
    },
    {
      requirement: '企业系统集成经验（ERP/CRM/OA对接，含API鉴权、数据映射、异步队列）',
      importance: 'high',
      suggestion: '简历中无法凭空添加，但可在项目描述中强调"对接外部系统的设计意识"——比如项目二的评估框架设计中，强调"如何为不同系统设计统一的适配层"；面试中主动说明学习路径',
    },
    {
      requirement: '3-5年商业项目工作经验（JD明确要求，现有项目均为个人独立学习项目）',
      importance: 'medium',
      suggestion: '在简历开头加一句说明上下文：「以下项目为过去8个月内密集自主研发，代码和文档均可查证」，用项目深度和可复现性弥补年限不足；主动量化时间投入（每周40+小时，等效全职经验）',
    },
    {
      requirement: '提示词工程（Prompt Engineering）系统实践——当前简历中提示词相关内容未单独强调',
      importance: 'medium',
      suggestion: '项目二的评估框架里有"同一题目所有模型使用完全相同的prompt"的公平设计，这正是提示词工程思维的体现；建议在技术栈或项目描述中明确加入"Prompt Engineering"关键词',
    },
    {
      requirement: '客户现场沟通与需求挖掘经验（FDE核心软技能，与纯研发角色的关键差异）',
      importance: 'low',
      suggestion: '可通过项目四的"multi-session协作框架"类比：管理多个Claude会话就像协调多个利益相关方；面试中举例说明你如何在没有明确需求时从约束倒推方案（42COG方法论的real.md部分）',
    },
  ],
  rewrites: [
    {
      original: '独立完成（架构 / 数据 / 训练 / SFT / 部署全流程）',
      improved: '独立完成从0到1私有化部署全链路：手写模型架构 → 数据管道 → H100云端预训练（$36成本，6小时）→ SFT指令对齐 → HuggingFace线上部署，具备在客户私有环境复现完整流程的能力',
      reason: 'FDE视角下，"全流程"本身不是卖点，"能在客户现场独立复现"才是。加入成本量化和可迁移性说明，直接对应FDE的核心价值主张',
    },
    {
      original: 'Kimi-K2.6 允许 CoT 时 GSM8K 接近满分，禁用推理后跌至 20%',
      improved: '设计对照实验量化推理链依赖性：同一模型启用/禁用CoT，GSM8K准确率从接近满分跌至20%——这一发现直接影响如何为客户的AI产品设计限速策略和降级方案',
      reason: '把技术发现转化为产品决策含义，这是FDE"业务翻译"能力的直接体现；面试官看到的不只是"你会测试"，而是"你知道测试结论如何影响产品方案"',
    },
    {
      original: 'Q4_K_M 是 k-quant 帕累托最优点——相比 Q8 文件缩小约 50%、推理速度快约 30%，PPL 损失仅 2-3%',
      improved: 'Q4_K_M量化方案在客户私有化部署场景下的成本-质量最优解：VRAM减半（等效同预算服务2×并发）、推理速度+30%、质量损失2-3%可接受，配合imatrix校准可再降PPL 10-15%——可直接为客户输出量化选型建议书',
      reason: '从"实验数据"升级为"客户决策工具"；FDE的价值在于把技术结论转化为客户可以签字的方案建议，数字+可操作性是关键',
    },
    {
      original: '建立 real.md → cog.md → spec → code 完整链路；解决多会话「失忆」的问题',
      improved: '设计「约束优先」AI产品开发工作流：在第一行代码前用结构化格式锁定≤7条现实约束（real.md），显著降低AI代码返工率；该方法论已在完整的Next.js全栈产品上验证（含数据库设计、Server Action、认证系统），可直接复用于客户的AI落地项目',
      reason: '强调"已验证"和"可直接复用"，把方法论从"我学到了什么"转化为"我能给客户带来什么"；Next.js全栈背景也回应了FDE对全栈交付能力的要求',
    },
  ],
  sessionId: `sess_mock_001`,
}
