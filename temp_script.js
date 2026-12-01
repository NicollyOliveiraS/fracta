
        tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    colors: {
                        brand: {
                            50: '#fff8f1',
                            500: '#c56e33',
                            600: '#a95a26',
                            900: '#45291b',
                        },
                        darkbg: '#0B0F17',
                        darkcard: '#151C2C',
                        darkborder: '#232D42',
                    }
                }
            }
        }
        const temaSalvoIndex = localStorage.getItem('tema');
        if (temaSalvoIndex === 'dark' || (!temaSalvoIndex && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    