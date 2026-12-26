// Every message the bot sends. A button message holds at most 640 characters.

export const BUTTON_TITLE='Masuk ke Welakarta'

export const COPY={
 // invite: the follow requirement is off, so the link reply invites instead.
 link:({invite=false}={})=>'Tautan masukmu ke Welakarta sudah siap! Berlaku 10 menit untuk sekali pakai. Jangan bagikan ke siapa pun, ya.'
  +(invite?'\n\nSupaya tidak ketinggalan kabar kota, ikuti juga akun ini.':'')
  +'\n\nPesan ini dikirim otomatis.',
 followFirst:()=>'Selamat datang, calon warga Welakarta! Ikuti akun ini dulu, lalu kirim MASUK lagi supaya tautan masukmu langsung terkirim.\n\nPesan ini dikirim otomatis.',
 limited:()=>'Tautan terakhirmu masih berlaku selama belum lewat 10 menit dan belum dipakai. Kalau sudah tidak bisa dipakai, tunggu paling lama satu jam, lalu kirim MASUK lagi.\n\nPesan ini dikirim otomatis.',
 help:()=>'Halo! Mau jadi warga Welakarta? Cukup kirim MASUK, tautan masukmu langsung terkirim ke sini.\n\nPesan ini dikirim otomatis.'
}
