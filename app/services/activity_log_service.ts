import ActivityLog from '#models/activity_log'

interface ActivityData 
{
    userId: number | null
    actorName: string
    action: string
    subjectType: string
    subjectId?: number | null
    description: string
}


export default class ActivityLogService 
{
    static async log(data: ActivityData) {

    await ActivityLog.create({
        userId: data.userId,
        actorName: data.actorName,
        action: data.action,
        subjectType: data.subjectType,
        subjectId: data.subjectId ?? null,
        description: data.description,
    })

  }

}