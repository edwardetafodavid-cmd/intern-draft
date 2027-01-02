/* School inboxes often send our emails to junk. Say so while the address is being typed, but never block it. */
{
App.isSchool=e=>/@([^\s@]+\.)?(edu(\.[a-z]{2})?|ac\.[a-z]{2}|k12\.[a-z]{2}\.us)$/i.test(String(e||'').trim())||/@([^\s@]+\.)?(utoronto|ubc|mcgill|queensu|uwaterloo|torontomu|yorku|uottawa|mcmaster|uwo|unb|uoguelph|ualberta|ucalgary|sfu|dal|concordia)\.ca$/i.test(String(e||'').trim());
const T='School emails often land in junk or trash. Use a personal email so you don’t miss anything, or keep this one and check your junk folder.';
document.addEventListener('input',e=>{const p=document.querySelector(`.etip[data-for="${CSS.escape(e.target.id||'-')}"]`);if(!p)return;const on=App.isSchool(e.target.value);if(on!==p.classList.contains('on')){p.classList.toggle('on',on);p.textContent=on?T:''}});
}
