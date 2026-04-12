"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmotionAnalyticsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const axios_1 = require("@nestjs/axios");
const emotion_user_trend_entity_1 = require("./entities/emotion-user-trend.entity");
const emotion_session_entity_1 = require("./entities/emotion-session.entity");
const emotion_snapshot_entity_1 = require("./entities/emotion-snapshot.entity");
const emotion_session_summary_entity_1 = require("./entities/emotion-session-summary.entity");
const Intervention_log_entity_1 = require("./entities/Intervention-log.entity");
const Mental_health_risk_profile_entity_1 = require("./entities/Mental-health-risk-profile.entity");
const Mentals_healths_alert_entity_1 = require("./entities/Mentals-healths-alert.entity");
const emotion_session_service_1 = require("./services/emotion-session.service");
const emotion_snapshot_service_1 = require("./services/emotion-snapshot.service");
const emotion_summary_service_1 = require("./services/emotion-summary.service");
const emotion_analytics_service_1 = require("./services/emotion-analytics.service");
const emotion_ai_service_1 = require("./services/emotion-ai.service");
const Risk_profile_service_1 = require("./services/Risk-profile.service");
const Intervention_service_1 = require("./services/Intervention.service");
const Alert_detection_service_1 = require("./services/Alert_detection.service");
const mental_health_dashboard_service_1 = require("./services/mental-health-dashboard.service");
const early_warning_service_1 = require("./services/early-warning.service");
const intervention_outcome_service_1 = require("./services/intervention-outcome.service");
const explainable_alert_service_1 = require("./services/explainable-alert.service");
const parent_dashboard_service_1 = require("./services/parent-dashboard.service");
const emotion_analytics_controller_1 = require("./controllers/emotion-analytics.controller");
const emotion_dashboard_controller_1 = require("./controllers/emotion-dashboard.controller");
const Admin_mental_health_controller_1 = require("./controllers/Admin-mental-health.controller");
const Mental_health_controller_1 = require("./controllers/Mental-health.controller");
const mental_health_dashboard_controller_1 = require("./controllers/mental-health-dashboard.controller");
const early_warning_controller_1 = require("./controllers/early-warning.controller");
const parent_dashboard_controller_1 = require("./controllers/parent-dashboard.controller");
let EmotionAnalyticsModule = class EmotionAnalyticsModule {
};
exports.EmotionAnalyticsModule = EmotionAnalyticsModule;
exports.EmotionAnalyticsModule = EmotionAnalyticsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                emotion_session_entity_1.EmotionSession,
                emotion_snapshot_entity_1.EmotionSnapshot,
                emotion_session_summary_entity_1.EmotionSessionSummary,
                emotion_user_trend_entity_1.EmotionUserTrend,
                Intervention_log_entity_1.InterventionLog,
                Mental_health_risk_profile_entity_1.MentalHealthRiskProfile,
                Mentals_healths_alert_entity_1.MentalHealthAlert,
            ], 'emotionDB'),
            axios_1.HttpModule.register({
                timeout: 10000,
                maxRedirects: 5,
            }),
        ],
        providers: [
            emotion_session_service_1.EmotionSessionService,
            emotion_snapshot_service_1.EmotionSnapshotService,
            emotion_summary_service_1.EmotionSummaryService,
            emotion_analytics_service_1.EmotionAnalyticsService,
            emotion_ai_service_1.EmotionAiService,
            Risk_profile_service_1.RiskProfileService,
            Intervention_service_1.InterventionService,
            Alert_detection_service_1.AlertDetectionService,
            mental_health_dashboard_service_1.MentalHealthDashboardService,
            early_warning_service_1.EarlyWarningService,
            intervention_outcome_service_1.InterventionOutcomeService,
            explainable_alert_service_1.ExplainableAlertService,
            parent_dashboard_service_1.ParentDashboardService,
        ],
        controllers: [
            emotion_analytics_controller_1.EmotionAnalyticsController,
            emotion_dashboard_controller_1.EmotionDashboardController,
            Admin_mental_health_controller_1.AdminMentalHealthController,
            Mental_health_controller_1.MentalHealthController,
            mental_health_dashboard_controller_1.MentalHealthDashboardController,
            early_warning_controller_1.EarlyWarningController,
            parent_dashboard_controller_1.ParentDashboardController,
        ],
        exports: [
            emotion_session_service_1.EmotionSessionService,
            emotion_analytics_service_1.EmotionAnalyticsService,
            Risk_profile_service_1.RiskProfileService,
            Intervention_service_1.InterventionService,
            Alert_detection_service_1.AlertDetectionService,
            mental_health_dashboard_service_1.MentalHealthDashboardService,
            early_warning_service_1.EarlyWarningService,
            explainable_alert_service_1.ExplainableAlertService,
            parent_dashboard_service_1.ParentDashboardService,
        ],
    })
], EmotionAnalyticsModule);
//# sourceMappingURL=emotion-analytics.module.js.map