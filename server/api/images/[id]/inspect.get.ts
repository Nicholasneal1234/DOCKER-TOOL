import { getDocker } from '../../../utils/docker'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const docker = getDocker()
  try {
    return await docker.getImage(id).inspect()
  } catch (err: any) {
    throw createError({ statusCode: 404, message: err.message })
  }
})
