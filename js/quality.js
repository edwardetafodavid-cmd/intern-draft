/* Which listings are worth a student's time. Only facts anyone can check on the listing: pay, dates, class years, who read it.
   It never hides a listing. It marks the strong ones, says why, and flags unpaid ones. */
{const no=/^unpaid|no pay|not paid/i,yes=/\$\s?\d|^paid|stipend|full tuition|housing|salary|hourly/i;
const why=o=>{const r=[];if(yes.test(o.pay)&&!no.test(o.pay))r.push('pays');if(o.dates.some(d=>d.k==='close')&&o.src!=='est')r.push('closing date posted');if(!o.anyYear&&o.cit!=='check')r.push('says who can apply');if(!o.feed)r.push('checked by hand');if(/housing|travel|mentor|full tuition/i.test(o.pay+o.what+o.note))r.push('covers extra costs');return r};
const paid=o=>yes.test(o.pay)&&!no.test(o.pay),score=o=>why(o).length+(paid(o)?2:0)-(no.test(o.pay)?4:0),strong=o=>o.type!=='Event'&&paid(o)&&why(o).length>=2;
window.Quality={why,paid,score,strong,badge:o=>no.test(o.pay)?'<p class="ql un">Unpaid. Make sure it is worth your time.</p>':strong(o)?`<p class="ql"><b>Strong pick:</b> ${why(o).slice(0,3).join(', ')}.</p>`:''}}
