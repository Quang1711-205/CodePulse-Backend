"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var ExplainableAlertService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExplainableAlertService = void 0;
const common_1 = require("@nestjs/common");
let ExplainableAlertService = ExplainableAlertService_1 = class ExplainableAlertService {
    constructor() {
        this.logger = new common_1.Logger(ExplainableAlertService_1.name);
    }
    generateExplainableAlert(alertId, alertType, severity, riskScore, signals, temporalContext, metadata) {
        this.logger.log(`[EXPLAINABLE] Generating explanation for alert ${alertId}`);
        const summary = this.generateSummary(alertType, severity, riskScore, signals.filter(s => s.isAnomalous).length);
        const triggerFactors = this.explainTriggerFactors(signals);
        const timeline = this.buildTimeline(temporalContext, signals);
        const projection = this.generateProjection(riskScore, severity, temporalContext.trendDirection);
        const confidence = this.calculateConfidence(metadata.sessionsAnalyzed, metadata.dataSource, signals.length);
        return {
            alertId,
            alertType,
            severity,
            riskScore: Number(riskScore.toFixed(1)),
            confidence,
            explanation: {
                summary,
                triggerFactors,
                timeline,
            },
            projection,
            transparency: {
                dataSource: metadata.dataSource,
                dataPeriod: metadata.dataPeriod,
                sessionsAnalyzed: metadata.sessionsAnalyzed,
                algorithmVersion: 'v2.0-early-warning',
                lastUpdated: new Date(),
            },
        };
    }
    generateSummary(alertType, severity, riskScore, anomalousCount) {
        const severityText = {
            critical: 'NGHIÊM TRỌNG',
            high: 'CAO',
            moderate: 'TRUNG BÌNH',
            low: 'THẤP',
        }[severity] || 'KHÔNG XÁC ĐỊNH';
        return `Phát hiện ${anomalousCount} dấu hiệu bất thường dẫn đến mức độ nguy cơ ${severityText} (risk score: ${riskScore.toFixed(0)}/100).`;
    }
    explainTriggerFactors(signals) {
        const anomalousSignals = signals.filter(s => s.isAnomalous);
        if (anomalousSignals.length === 0) {
            return [];
        }
        const sortedSignals = anomalousSignals.sort((a, b) => (b.weight * b.deviationPercent) - (a.weight * a.deviationPercent));
        return sortedSignals.map(signal => {
            const contribution = signal.weight * Math.abs(signal.deviationPercent);
            return {
                factor: this.translateFactorName(signal.name),
                value: signal.current,
                threshold: signal.baseline,
                contribution: Number(contribution.toFixed(1)),
                severity: this.determineSeverityLevel(signal.deviationPercent),
                explanation: this.generateFactorExplanation(signal),
            };
        });
    }
    translateFactorName(factorName) {
        const translations = {
            engagement_drop: 'Giảm tần suất học tập',
            abandonment_increase: 'Tăng tỷ lệ bỏ dở bài tập',
            duration_drop: 'Giảm thời lượng mỗi phiên học',
            mental_health_drop: 'Sụt giảm sức khỏe tinh thần',
            stress_increase: 'Tăng mức độ căng thẳng',
            focus_drop: 'Giảm khả năng tập trung',
        };
        return translations[factorName] || factorName;
    }
    determineSeverityLevel(deviationPercent) {
        const absDeviation = Math.abs(deviationPercent);
        if (absDeviation >= 50)
            return 'critical';
        if (absDeviation >= 35)
            return 'high';
        if (absDeviation >= 20)
            return 'medium';
        return 'low';
    }
    generateFactorExplanation(signal) {
        const change = signal.deviationPercent;
        const absChange = Math.abs(change);
        const templates = {
            engagement_drop: `Bạn giảm ${absChange.toFixed(0)}% số lượng sessions học so với mức bình thường (${signal.baseline.toFixed(1)} → ${signal.current.toFixed(1)} sessions/tuần). Đây là dấu hiệu SỚM cho thấy động lực đang giảm sút.`,
            abandonment_increase: `Tỷ lệ bỏ dở bài tập tăng ${absChange.toFixed(0)}% (từ ${(signal.baseline * 100).toFixed(0)}% lên ${(signal.current * 100).toFixed(0)}%). Điều này cho thấy bạn đang gặp khó khăn hoặc mất kiên nhẫn với nội dung học.`,
            duration_drop: `Thời lượng mỗi phiên học giảm ${absChange.toFixed(0)}% (từ ${signal.baseline.toFixed(0)} phút xuống ${signal.current.toFixed(0)} phút). Có thể bạn đang mệt mỏi hoặc khó tập trung hơn trước.`,
            mental_health_drop: `Chỉ số sức khỏe tinh thần giảm ${absChange.toFixed(0)}% so với baseline cá nhân của bạn. Đây là dấu hiệu CẦN QUAN TÂM.`,
            stress_increase: `Mức độ stress tăng ${absChange.toFixed(0)}% trong thời gian gần đây. Nếu không được xử lý, có thể dẫn đến kiệt sức.`,
            focus_drop: `Khả năng tập trung giảm ${absChange.toFixed(0)}%. Môi trường học tập hoặc trạng thái tinh thần có thể đang ảnh hưởng đến hiệu suất.`,
        };
        return templates[signal.name] || `${signal.name}: thay đổi ${change.toFixed(1)}%`;
    }
    buildTimeline(temporalContext, signals) {
        const timeline = [];
        if (temporalContext.daysObserved > 0) {
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - temporalContext.daysObserved);
            timeline.push({
                date: startDate.toISOString().split('T')[0],
                event: 'Bắt đầu phát hiện thay đổi',
                impact: 'Các chỉ số bắt đầu lệch khỏi baseline cá nhân',
            });
        }
        if (temporalContext.isPersistent) {
            const confirmDate = new Date();
            confirmDate.setDate(confirmDate.getDate() - 3);
            timeline.push({
                date: confirmDate.toISOString().split('T')[0],
                event: 'Xác nhận pattern kéo dài',
                impact: `Pattern đã kéo dài ${temporalContext.daysObserved} ngày, không phải tạm thời`,
            });
        }
        timeline.push({
            date: new Date().toISOString().split('T')[0],
            event: 'Đánh giá hiện tại',
            impact: temporalContext.trendDirection === 'declining'
                ? 'Xu hướng đang XẤU ĐI, cần can thiệp ngay'
                : temporalContext.trendDirection === 'improving'
                    ? 'Xu hướng đang CẢI THIỆN, tiếp tục theo dõi'
                    : 'Xu hướng ỔN ĐỊNH, duy trì cảnh giác',
        });
        return timeline;
    }
    generateProjection(currentRisk, severity, trendDirection) {
        let noInterventionDays;
        let noInterventionRisk;
        let noInterventionLikelihood;
        if (severity === 'critical') {
            noInterventionDays = 3;
            noInterventionRisk = Math.min(currentRisk + 25, 100);
            noInterventionLikelihood = 'very_high';
        }
        else if (severity === 'high') {
            noInterventionDays = 7;
            noInterventionRisk = Math.min(currentRisk + 20, 100);
            noInterventionLikelihood = 'high';
        }
        else {
            noInterventionDays = 14;
            noInterventionRisk = Math.min(currentRisk + 15, 100);
            noInterventionLikelihood = 'moderate';
        }
        if (trendDirection === 'declining') {
            noInterventionDays = Math.ceil(noInterventionDays * 0.7);
            noInterventionRisk = Math.min(noInterventionRisk + 10, 100);
        }
        const noInterventionDesc = `Trong ${noInterventionDays} ngày tới, risk score có thể tăng lên ${noInterventionRisk.toFixed(0)}/100. ` +
            `Khả năng xảy ra khủng hoảng sức khỏe tinh thần: ${this.translateLikelihood(noInterventionLikelihood)}.`;
        let interventionDays;
        let interventionRisk;
        let interventionLikelihood;
        if (severity === 'critical') {
            interventionDays = 14;
            interventionRisk = Math.max(currentRisk - 30, 20);
            interventionLikelihood = 'low';
        }
        else if (severity === 'high') {
            interventionDays = 10;
            interventionRisk = Math.max(currentRisk - 25, 25);
            interventionLikelihood = 'low';
        }
        else {
            interventionDays = 7;
            interventionRisk = Math.max(currentRisk - 20, 30);
            interventionLikelihood = 'very_low';
        }
        const interventionDesc = `Nếu thực hiện can thiệp ngay, trong ${interventionDays} ngày risk score có thể giảm xuống ${interventionRisk.toFixed(0)}/100. ` +
            `Khả năng phục hồi: ${this.translateLikelihood(interventionLikelihood)}.`;
        return {
            ifNoIntervention: {
                estimatedDays: noInterventionDays,
                projectedRiskScore: Number(noInterventionRisk.toFixed(1)),
                likelihood: noInterventionLikelihood,
                description: noInterventionDesc,
            },
            ifIntervention: {
                estimatedDays: interventionDays,
                projectedRiskScore: Number(interventionRisk.toFixed(1)),
                likelihood: interventionLikelihood,
                description: interventionDesc,
            },
        };
    }
    translateLikelihood(likelihood) {
        const translations = {
            very_high: 'RẤT CAO',
            high: 'CAO',
            moderate: 'TRUNG BÌNH',
            low: 'THẤP',
            very_low: 'RẤT THẤP',
        };
        return translations[likelihood] || likelihood;
    }
    calculateConfidence(sessionsAnalyzed, dataSource, signalsCount) {
        let confidence = 60;
        if (sessionsAnalyzed >= 20) {
            confidence += 20;
        }
        else if (sessionsAnalyzed >= 10) {
            confidence += 15;
        }
        else if (sessionsAnalyzed >= 5) {
            confidence += 10;
        }
        if (dataSource === 'real') {
            confidence += 15;
        }
        else if (dataSource === 'demo') {
            confidence -= 10;
        }
        if (signalsCount >= 4) {
            confidence += 10;
        }
        else if (signalsCount >= 3) {
            confidence += 5;
        }
        return Math.max(40, Math.min(95, Math.round(confidence)));
    }
};
exports.ExplainableAlertService = ExplainableAlertService;
exports.ExplainableAlertService = ExplainableAlertService = ExplainableAlertService_1 = __decorate([
    (0, common_1.Injectable)()
], ExplainableAlertService);
//# sourceMappingURL=explainable-alert.service.js.map