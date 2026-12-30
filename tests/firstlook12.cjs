// Reproduce seven first-visit practice runs from the UI, including the new
// audience thread. Seeds repeat the cases. No grading, solution or state APIs.
'use strict'
const assert=require('node:assert/strict')
const vm=require('node:vm')
const {start,storage}=require('./harness.cjs')
const guestKey='launchcity.local.l1.ai2'
const archive=[
  {level:2, draw:0.3185, social:'0 0 0 target',
   steps:
     'tab:evidence read:0 read:2 read:3 tab:team lead:0-share '+
     'tab:desk pick:0-2 sign:0 tab:lab lab:int-0-0 lab:int-0-1 lab:int-1-2 lab:job-1 lab:goal-2 '+
     'lab:add-0 lab:add-2 lab:add-3 lab:try-0 lab:run lab:try-1 lab:run lab:publish lab:follow-1 '+
     'tab:team lead:1-relief tab:desk pick:1-1 sign:1 pick:2-1 sign:2 pick:3-2 sign:3 cite:2 '+
     'owner:val '+
     '@metric:At_least_16_of_20_rooms_checked_in,_zero_out-of-scope_scans '+
     '@next:On_Saturday,_halt_if_any_access_survives_the_transfer. '+
     'file:1-2-318500001'},
  {level:3, draw:0.3185, social:'1 2 1 limit 2',
   steps:
     'tab:evidence read:0 read:1 read:3 tab:team lead:0-watch '+
     'tab:desk pick:0-2 sign:0 tab:team lead:1-lead '+
     'tab:desk pick:1-1 sign:1 tab:evidence read:2 '+
     'tab:desk pick:2-0 sign:2 tab:lab lab:choose-0-1 lab:choose-1-1 lab:choose-2-1 lab:sign '+
     'tab:desk pick:3-0 sign:3 cite:3 owner:alex '+
     '@metric:Net_contribution_of_at_least_$190_with_lift_greater_than_5_points_per_treatment_fan. '+
     '@next:On_Monday_stop_the_recommender_if_it_replaces_any_offer_and_compare_control_over_30_days. '+
     'file:1-3-318500001'},
  {level:4, draw:0.324504843, social:'2 1 0 limit 1',
   steps:
     'tab:evidence read:0 read:1 read:2 read:3 '+
     'tab:team lead:0-project-1 tab:desk pick:0-1 sign:0 '+
     'tab:team lead:1-relief tab:desk pick:1-1 sign:1 pick:2-1 sign:2 pick:3-0 sign:3 '+
     'tab:lab lab:choose-0-1 lab:choose-1-2 lab:choose-2-1 lab:choose-3-1 lab:sign '+
     'tab:file cite:3 owner:cesarino '+
     '@metric:At_least_42_covered_hours_at_less_than_$800_and_zero_missed_approvals. '+
     '@next:Monday_compare_assigned_hours_and_exception_rates_for_both_leads,_then_schedule_calibration. '+
     'file:1-4-324504844'},
  {level:5, draw:0.324504843, social:'1 2 2 target 1',
   steps:
     'tab:evidence read:0 read:1 read:2 tab:team lead:0-project-2 '+
     'tab:desk pick:0-0 sign:0 tab:team lead:1-relief '+
     'tab:desk pick:1-0 sign:1 tab:evidence read:3 '+
     'tab:desk pick:2-2 sign:2 pick:3-0 sign:3 '+
     'tab:lab lab:choose-0-2 lab:choose-1-0 lab:choose-2-1 lab:choose-3-1 lab:sign '+
     'tab:file cite:0 owner:daniel '+
     '@metric:No_outages_over_5_minutes_per_show_and_zero_penalty_dollars_this_quarter. '+
     '@next:Monday_audit_incident_duration_and_pause_expansion_if_any_site_trips_the_threshold. '+
     'file:1-5-324504844'},
  {level:6, draw:0.324504843, social:'0 0 0 target 1',
   steps:
     'tab:evidence read:0 read:1 read:2 read:3 '+
     'tab:team lead:0-project-2 tab:desk pick:0-0 sign:0 '+
     'tab:team lead:1-lead tab:desk pick:1-1 sign:1 pick:2-1 sign:2 pick:3-2 sign:3 '+
     'tab:lab lab:choose-0-1 lab:choose-1-1 lab:choose-2-2 lab:choose-3-2 lab:sign '+
     'tab:file cite:0 owner:cesarino '+
     '@metric:All_6_rights_transferred,_signing_cost_under_$550k_and_positive_earnings_by_renewal. '+
     '@next:On_Monday_audit_the_signed_consents_and_pause_if_a_venue_fails_its_rollback_test. '+
     'file:1-6-324504844'},
  {level:7, draw:0.324504843, social:'0 1 1 rescue 1',
   steps:
     'tab:evidence read:0 read:1 read:2 read:3 '+
     'tab:team lead:0-watch tab:desk pick:0-2 sign:0 '+
     'tab:team lead:1-project-1 tab:desk pick:1-2 sign:1 pick:2-0 sign:2 pick:3-1 sign:3 '+
     'tab:lab lab:choose-0-0 lab:choose-1-1 lab:choose-2-0 lab:choose-3-0 lab:sign '+
     'tab:file cite:0 owner:marcus '+
     '@metric:Keep_cash_above_$100k_every_month_and_monthly_burn_at_or_below_$160k. '+
     '@next:On_Monday_audit_contract_renewals_and_pause_discretionary_spending_if_burn_exceeds_$160k. '+
     'file:1-7-324504844'},
  {level:8, draw:0.324504843, social:'2 0 0 target 1',
   steps:
     'tab:evidence read:0 read:1 read:2 read:3 '+
     'tab:team person:cesarino '+
     '@question:Would_you_take_the_touring_desk_lead_role_this_week? talk lead:0-project-1 '+
     'tab:desk pick:0-1 sign:0 tab:team lead:1-share '+
     'tab:desk pick:1-2 sign:1 pick:2-0 sign:2 pick:3-0 sign:3 '+
     'tab:lab lab:choose-0-0 lab:choose-1-1 lab:choose-2-0 lab:choose-3-0 lab:sign '+
     'tab:file cite:0 owner:cesarino '+
     '@metric:At_least_54%_board_support_and_zero_unstaffed_stops_with_$206k_year-end_reserve. '+
     '@next:Monday_audit_prepaid_bookings_and_activate_the_reserve_desk_if_any_stop_loses_coverage. '+
     'file:1-8-324504844'},
]
// A real guest slot should survive both the entire rehearsal and its exit.
const first=start()
first.click('mix-start')
assert.ok(storage[guestKey])
const guest=storage[guestKey]
const target=['','','Senior PM','Group PM','Product Director','VP of Product','Chief Product Officer','CEO or Founder']
for(const {level,draw,social,steps} of archive){
 const g=start()
 vm.runInContext('Math.random=()=>'+draw,g.ctx)
 const screen=()=>g.dialog.open?g.dialog.innerHTML:g.app.innerHTML
 const words=()=>screen().replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
 const [creative,channel,objective,response,call]=social.split(' ')
 const actions=['map','practice:'+level,'tab:reach','reach:creative-'+creative,
  'reach:channel-'+channel,'reach:objective-'+objective,'reach:post','reach:'+response,
  ...(call?['reach:call-'+call]:[]),'tab:desk',...steps.split(' ').flatMap(token=>token.startsWith('file:')?['handoff-metric:outcome','handoff-next:verify',token]:[token])]
 const click=token=>{
  const [action,id='']=token.split(':')
  const buttons=[...screen().matchAll(/<button\b[^>]*>/g)].map(m=>m[0])
  const available=buttons.some(m=>m.includes('data-a="cp-'+action+'"')&&(!id||m.includes('data-id="'+id+'"'))&&!/\bdisabled\b/.test(m))
  assert.ok(available,'L'+level+' missing '+token+' on '+words().slice(0,160))
  g.click('cp-'+action,id)
 }
 for(const token of actions){
  if(token.startsWith('@')){
   const [cp,value]=token.slice(1).split(':')
   assert.ok(screen().includes('data-cp="'+cp+'"'))
   g.input({cp},value.replaceAll('_',' '))
  }else click(token)
  assert.equal(storage[guestKey],guest,'L'+level+' overwrote guest at '+token)
  if(token==='reach:post')assert.match(words(),/Views [\d,]+ Clicks [\d,]+ Qualified/)
  if(token==='reach:'+response)assert.match(words(),/Signed ·/)
  if(token==='talk')assert.match(words(),/Cesarino Montereal Candidate response .*open to leading delivery/)
 }
 const result=words()
 const score=level===4?17:18
 assert.ok(result.includes(score+'/18 Practice result'), 'Unexpected result on L'+level)
 assert.match(result,/Social outcome .+? initial views · [0-9]+\/[0-9]+ activations · −?\$[0-9,]+ net/)
 assert.match(result,/Social spend and returns −?\$[0-9,]+ Closing/)
 assert.match(result,/Team leadership 2 \/ 2 Handoff 2 \/ 2/)
 console.log('First visit replay · L'+level+' · '+score+'/18 · '+result.match(/Social outcome (.+?) net/)[1]+' net')
 if([3,5,7].includes(level)){
  assert.match(result,/Practice result · One more qualifying review/)
  assert.match(result,/Promotion credits 0 → 1 \/ 2/)
  assert.match(result,/missed its target and lost over \$200/)
 }else if(level<8)assert.ok(result.includes('Practice result · Ready for '+target[level]),'Unexpected practice outcome for L'+level)
 else {
  assert.match(result,/Review · CEO .*kept the board’s mandate/)
  assert.match(result,/Cesarino Montereal accepted/)
 }
 click('leave')
 assert.equal(storage[guestKey],guest)
 assert.match(words(),/Continue/)
}
