import {retry} from './coach'

export const requiredCorrect = 2
export const newOrder = {index:0,queue:[],score:0}

export function readyForDecoration(run) {
  return run.score>=requiredCorrect && !run.queue.length && !run.current
}

export function nextRetry(run) {
  const question=run.queue[0]
  if(question && (run.index>=(question.retryAfter??0) || run.score>=requiredCorrect)) return question
}

export function gradeOrder(run,q,correct) {
  const next={
    ...run,
    index:run.index+Number(!q.review),
    current:null,
    queue:q.review?run.queue.slice(1):[...run.queue],
  }
  const key=q.type+'|'+(q.number||q.word||q.say)
  if(correct && next.score<requiredCorrect && !next.credited?.includes(key)) {
    next.score++
    next.credited=[...(next.credited||[]),key]
  }
  if(!correct && !q.review) {
    next.queue.push(retry({...q,retryAfter:next.index+1}))
  }
  return next
}
