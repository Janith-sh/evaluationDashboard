export const DASHBOARD_QUERY = `
WITH
base AS (
    SELECT
        ps.id                    AS session_id,
        ps.participant_id,
        ps.current_stage,
        ps.training_submission_ids,
        ps.round1_submission_ids,
        ps.round2_submission_ids
    FROM participant_sessions ps
    WHERE ps.participant_id > 7204
),
interview_status AS (
    SELECT
        i.participant_session_id,
        i.status
    FROM interview_sessions i
    WHERE i.participant_session_id IN (SELECT session_id FROM base)
)
SELECT
    COUNT(*)                                                         AS "total_logins",
    COUNT(*) FILTER (WHERE current_stage = 'training')               AS "in_training",
    COUNT(*) FILTER (WHERE current_stage IN ('round1', 'round2', 'interview', 'completed')) AS "finished_training",
    COUNT(*) FILTER (WHERE current_stage = 'round1')                 AS "in_round1",
    COUNT(*) FILTER (WHERE current_stage IN ('round2', 'interview', 'completed')) AS "finished_round1",
    COUNT(*) FILTER (WHERE current_stage = 'round2')                 AS "in_round2",
    COUNT(*) FILTER (WHERE current_stage IN ('interview', 'completed')) AS "finished_round2",
    COUNT(*) FILTER (
        WHERE current_stage = 'interview'
          AND EXISTS (
              SELECT 1 FROM interview_status ist
              WHERE ist.participant_session_id = base.session_id
                AND ist.status = 'IN_PROGRESS'
          )
    )                                                                AS "in_interview",
    COUNT(*) FILTER (
        WHERE EXISTS (
            SELECT 1 FROM interview_status ist
            WHERE ist.participant_session_id = base.session_id
              AND ist.status = 'COMPLETED'
        )
    )                                                                AS "interview_completed",
    COUNT(*) FILTER (
        WHERE current_stage = 'interview'
          AND EXISTS (
              SELECT 1 FROM interview_status ist
              WHERE ist.participant_session_id = base.session_id
                AND ist.status = 'PENDING'
          )
          AND NOT EXISTS (
              SELECT 1 FROM interview_status ist
              WHERE ist.participant_session_id = base.session_id
                AND ist.status = 'COMPLETED'
          )
    )                                                                AS "interview_expired",
    COUNT(*) FILTER (WHERE current_stage = 'completed')              AS "completed_all"
FROM base;
`;