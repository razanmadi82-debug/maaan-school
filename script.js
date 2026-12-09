
// القائمة العلوية
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');

if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// السنة الحالية
const year = document.getElementById('year');
if (year) {
  year.textContent = new Date().getFullYear();
}

// نموذج التواصل مع Supabase
const contactForm = document.getElementById('contactForm');
const formNote = document.getElementById('formNote');

if (contactForm) {
  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const submitButton = contactForm.querySelector('button[type="submit"]');

    if (!window.supabaseClient) {
      formNote.textContent = 'تعذر الاتصال بالخدمة. يرجى المحاولة لاحقاً.';
      return;
    }

    const formData = new FormData(contactForm);

    const name = formData.get('name').trim();
    const email = formData.get('email').trim();
    const message = formData.get('message').trim();

    submitButton.disabled = true;
    submitButton.textContent = 'جارٍ الإرسال...';
    formNote.textContent = '';

    try {
      const { error } = await window.supabaseClient
        .from('submissions')
        .insert([{
          title: 'رسالة تواصل من ' + name,
          description: message + (email ? '\nالبريد الإلكتروني: ' + email : ''),
          category: 'contact',
          'submitter-name': name,
          status: 'pending'
        }]);

      if (error) throw error;

      formNote.textContent =
        'شكراً لمشاركتك! وصلت رسالتك بنجاح، وستتم مراجعتها من إدارة المبادرة.';

      contactForm.reset();

    } catch (error) {
      console.error('Submission error:', error);

      formNote.textContent =
        'لم نتمكن من إرسال الرسالة. يرجى المحاولة مرة أخرى.';
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'إرسال الرسالة';
    }
  });
}
