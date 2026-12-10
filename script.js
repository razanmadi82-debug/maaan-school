
// =====================================
// القائمة العلوية
// =====================================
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

// =====================================
// السنة الحالية
// =====================================
const year = document.getElementById('year');

if (year) {
  year.textContent = new Date().getFullYear();
}

// =====================================
// أنواع الملفات المسموحة
// نعتمد على الامتداد ونرسل MIME موحداً
// =====================================
const allowedFiles = {
  mp3: {
    mime: 'audio/mpeg',
    category: 'تسجيل صوتي'
  },
  wav: {
    mime: 'audio/wav',
    category: 'تسجيل صوتي'
  },
  mp4: {
    mime: 'video/mp4',
    category: 'فيديو'
  },
  mov: {
    mime: 'video/quicktime',
    category: 'فيديو'
  },
  jpg: {
    mime: 'image/jpeg',
    category: 'صورة'
  },
  jpeg: {
    mime: 'image/jpeg',
    category: 'صورة'
  },
  png: {
    mime: 'image/png',
    category: 'صورة'
  },
  webp: {
    mime: 'image/webp',
    category: 'صورة'
  },
  pdf: {
    mime: 'application/pdf',
    category: 'ملف PDF'
  }
};

const MAX_FILE_SIZE = 25 * 1024 * 1024;

// =====================================
// نموذج المشاركة
// =====================================
const contactForm = document.getElementById('contactForm');
const formNote = document.getElementById('formNote');

if (contactForm) {

  contactForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const button = contactForm.querySelector(
      'button[type="submit"]'
    );

    const fileInput = document.getElementById('mediaFile');

    if (!window.supabaseClient) {
      formNote.textContent =
        'تعذر الاتصال بالخدمة. يرجى المحاولة لاحقاً.';
      return;
    }

    const formData = new FormData(contactForm);

    const name = (formData.get('name') || '').trim();
    const email = (formData.get('email') || '').trim();
    const message = (formData.get('message') || '').trim();
    const category = formData.get('category');

    const file = fileInput?.files?.[0] || null;

    // التحقق من الحقول
    if (!name || !message || !category) {
      formNote.textContent =
        'يرجى تعبئة الحقول المطلوبة.';
      return;
    }

    // التحقق من نوع المشاركة والمرفق
    let fileRule = null;
    let extension = '';

    if (file) {

     const fileName = file.name.trim();
const lastDot = fileName.lastIndexOf('.');

extension = lastDot >= 0
  ? fileName.substring(lastDot + 1).trim().toLowerCase()
  : '';

fileRule = allowedFiles[extension];
 

      if (!fileRule) {
        formNote.textContent =
          'نوع الملف غير مسموح. يرجى اختيار ملف من الأنواع المحددة.';
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        formNote.textContent =
          'حجم الملف أكبر من 25 MB.';
        return;
      }

      if (file.size === 0) {
        formNote.textContent =
          'الملف فارغ، يرجى اختيار ملف آخر.';
        return;
      }

      if (fileRule.category !== category) {
        formNote.textContent =
          'نوع المشاركة لا يتطابق مع الملف المرفق.';
        return;
      }

    } else if (category !== 'خواطر ومقترحات') {

      formNote.textContent =
        'يرجى إرفاق الملف المناسب لنوع المشاركة.';
      return;
    }

    // بدء الإرسال
    if (button) {
      button.disabled = true;
      button.textContent = 'جارٍ إرسال المشاركة...';
    }

    formNote.textContent = '';

    try {

      let mediaData = {};

      // =====================================
      // رفع الملف إلى Supabase Storage
      // =====================================
      if (file) {

        const safeName = file.name
          .replace(/[^a-zA-Z0-9._-]/g, '_')
          .slice(-100);

        const filePath =
          'uploads/' + crypto.randomUUID() + '-' + safeName;

        const { data: uploadData, error: uploadError } =
          await window.supabaseClient.storage
            .from('submissions-media')
            .upload(filePath, file, {
              contentType: fileRule.mime,
              upsert: false
            });

        if (uploadError) {
          throw uploadError;
        }

        mediaData = {
          media_path: uploadData.path,
          media_type: fileRule.mime,
          media_name: file.name,
          media_size: file.size
        };
      }

      // =====================================
      // حفظ بيانات المشاركة في جدول submissions
      // =====================================
      const description =
        message +
        (email ? '\nالبريد الإلكتروني: ' + email : '');

      const { error: insertError } =
        await window.supabaseClient
          .from('submissions')
          .insert([{
            title: category + ' من ' + name,
            description: description,
            category: category,
            'submitter-name': name,
            status: 'pending',
            ...mediaData
          }]);

      if (insertError) {
        throw insertError;
      }

      // نجاح الإرسال
      formNote.textContent =
        'شكراً لمشاركتك! وصلت المشاركة بنجاح وهي بانتظار مراجعة إدارة المبادرة.';

      contactForm.reset();

    } catch (error) {

      console.error('Submission error:', error);

      formNote.textContent =
        'تعذر إرسال المشاركة. يرجى المحاولة مرة أخرى.';

    } finally {

      if (button) {
        button.disabled = false;
        button.textContent = 'إرسال المشاركة';
      }
    }
  });
}
