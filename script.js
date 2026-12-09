const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));
document.getElementById('year').textContent = new Date().getFullYear();
document.getElementById('contactForm').addEventListener('submit', event => {
  event.preventDefault();
  document.getElementById('formNote').textContent =
    'شكراً لمشاركتك. هذا النموذج تجريبي حالياً ولم تُرسل الرسالة؛ يلزم ربطه بخدمة استقبال رسائل.';
});
// اختبار الاتصال مع Supabase
async function testSupabaseConnection() {
  const { data, error } = await supabaseClient
    .from('submissions')
    .select('id')
    .limit(1);

  if (error) {
    console.error('Supabase connection error:', error.message);
    return;
  }

  console.log('Supabase connected successfully!');
}

testSupabaseConnection();
