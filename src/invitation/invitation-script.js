// Ported from the original single-file invitation (vanilla DOM script).
// Runs in the browser only; loaded with a dynamic import from the route.
import confetti from 'canvas-confetti';
import { createIcons, ArrowLeft, CalendarHeart, CalendarPlus, Check, ClockAlert, Code2, Copy, Download, Eye, FileDown, FileSpreadsheet, Heart, LogOut, MailOpen, MapPin, Pencil, Phone, PhoneCall, Printer, RotateCcw, Save, Search, Settings2, Trash2, Upload, UserPlus, Users, X } from 'lucide';
import { saveRsvp, listRsvps, changeAdminPassword, lookupGuest, listGuests, saveGuests } from '../lib/rsvp.functions';
import { textToRows, htmlToRows, rowsToGuests, mergeGuests, syncGuests } from '../lib/guest-import';
import envelopeAsset from '../assets/envelope.jpg.asset.json';
import bouquetAsset from '../assets/bouquet.jpg.asset.json';

const ICONS = { ArrowLeft, CalendarHeart, CalendarPlus, Check, ClockAlert, Code2, Copy, Download, Eye, FileDown, FileSpreadsheet, Heart, LogOut, MailOpen, MapPin, Pencil, Phone, PhoneCall, Printer, RotateCcw, Save, Search, Settings2, Trash2, Upload, UserPlus, Users, X };
function refreshIcons() { createIcons({ icons: ICONS }); }

export function initInvitation() {
    /* =====================================================================
     * 1. HÌNH ẢNH & CẤU HÌNH MẶC ĐỊNH
     * ===================================================================== */
    const DEFAULT_ENVELOPE_IMG = envelopeAsset.url;
    const DEFAULT_BOUQUET_IMG = bouquetAsset.url;

    const DEFAULT_EVENT = {
      graduateName: 'Đặng Tâm Nhã',
      dateDisplay: 'Chủ Nhật, 27/12/2026',
      dateISO: '2026-12-27',
      location: 'Trường ĐH Khoa học Tự nhiên • 227 Nguyễn Văn Cừ, Q.5',
      address: 'Vị trí đứng: Sân trường giữa Tòa B & Cột cờ (xem sơ đồ bên dưới).',
      message: "Sau sinh nhật tuổi 18 thì có lẽ đây là một trong những ngày đẹp nhất với Nhã, vừa là kết thúc, cũng vừa là mở đầu. Mà vào những dịp quan trọng như vậy, thì sao lại có thể thiếu những người quan trọng với mình được nhỉ?\n\nĐôi lời ngỏ mời, mong hôm ấy chúng ta có thể gặp lại.\n\n(Về quà cáp, mọi người tặng gì Nhã đều vui cả. Mong đây không phải vấn đề khiến mọi người lo toan quá nhiều, vì vốn dĩ chỉ cần gặp mặt, chụp cùng một bức hình trong ngày này đã là rất quý rồi đó.)",
      hostPhone: '',
      supportName: '',
      supportPhone: '',
      photoDataUrl: '',
      photoEnvDataUrl: ''
    };

    const ENC_GUESTS = {"salt":"q8cf2In3xiHdtYYhloysiA==","iter":200000,"rec":[{"id":"ecab8f951b307c1b","iv":"rHSfJ1ZMpSzxDsnY","ct":"GtWA0pDDajsgahZCTveRwU0b7XxWMq1uLfwsvovCH0sVSwZLyLD9iG8AubGAvB9nXX/bu9C78saqJJ2pEkuiwk1KEiO4xBKTzPsQnDzDEyYBQ+FLLtRqLziFlH/r0Yd+Tqnj2bHYKm5uLBP2nN3oXdF8g8YHCKTI3UNHCLTycZqUSXaEF7bODotRH1a5bq5weU5g8rnBdaeTCSnxGAU5QrxAhX2sVbghnKvFz4l+JP2c8nythoEnS0qQ1eA="},{"id":"ee712a274a9d0d6d","iv":"tvuVJOr8JIubX8KW","ct":"j40STCbOITWiX2/vCPr1lzVjpvKe2fsaZete3fd1zDmn9PPPym6nzYrUbJyJoLclSV9S728bMRV00/WwChwRjImYkXL1l+WylrxiiQ96e+2Q9NZz3ucdUGXsSyabmtiUDZKRsxGGeblKzUUCQuQLufln65iZ34WU9Wqt4pmtlVCFx0qxyXRwcAi0YLt5euK3h6aaVy3TszUbWJ7wMy0="},{"id":"4270c1dd68e1d4cd","iv":"udJ9FeCIehydiyoH","ct":"eE6bcYOEFDW2D8xisVzVrErEmwDDtmIxdR/4QaiAZLKjX/T+ewGexXBCa3Xrs3hbp7S6EPQqoduVkryg6sz0i3UxmXPHqE2kXAEV+hzfg+d4evBJiy5jFhY0pHLnUjtfCT3MYjdLdJttBTvMQh8gC4djyBnvw+5fgRFAptWySBOTjgaqMuPtg/4I8Yp09ZudT/A/F/7NZOthukdZm6etVTnSVaTSMwt4V9g9NIsP5p30N1QWRd7g4W5cNJOKy99IwG5cY83/HiHpyu3Lgl/wCpzYbYTOzGnx1XTiSaPzQwx0tkjAcPONqlNOHSUX9dPXJeh9J028Q44f6n1D+5/p+P96uSffY74="},{"id":"9000ee4e359604e2","iv":"i7rkg28diY0ncoTk","ct":"q/AS8eJZPWL8MsyGaVBBQiU0BS+QkmzPN0nnZoPefGtc48ak79U0qFdcId5Fy4CaILa9E8YzzJYhsotYxdXiC5QFokm2hF0+88uh/XMuBg=="},{"id":"179092e3a5371a01","iv":"RanJ6nOjOnFrCMZr","ct":"/p812gFZKeWHxDHyndjWw4iub/vJkqBcEr5xFINPtThMtq1LUsI/FuwCOKLHjka5f80kWVOkjmOvMyn7MyIH75eMXPvd7/K6hF3wRWj/7HVHLBxuEMRt0Z6W"},{"id":"bb7b2c6df823cb09","iv":"qzw7IPt9Agip+xjr","ct":"Dz2N9XWourYLPV8tP1BW0oFjyNkgTrt93pRbZiITB2fLjLD0Pp4a20LbIJCvdep0JSawdA+GwbN4oGC+z/9nCyXIFqXLRa+60KnLmXereqTIJqQ="},{"id":"5bdfb41001db868b","iv":"QwfhEXAV2zwYkKUa","ct":"jFLbyEzS+hgLg9Daw3ja1rOV5pTUo6rjRcZxDe44d475jerJiJSS+Q8LEEIXP7M5Rio/hv2j0zgO+FWlR1LNrKe8F3AMaMEaUA8ijQ=="},{"id":"2e0bada4189a3992","iv":"zTnIv+hSQqb4BWDk","ct":"8KpTH4Qg+AfZ1bnxL4SiLfEWius1iEYeY0gbEdBeOUBq6S53BvHZ5r4+KB3JrBtIvQFgndNVzhp1TXjW25HMofHofUQ4+a3K7tsRMok="},{"id":"8e1b14cedb1c2614","iv":"5YznrWLk/osKCWul","ct":"SvA1khjWWIIwEFfNi6kRlYFBdAFEFpVTOY2VycOns5/GMDejqam0LKzyLRP3FhZDSbZfK7onWxM9GIzv19EkqGyrytF7ZCQe3vUlQGLzXrWZzA=="},{"id":"aec1687c10bacf4c","iv":"s1vG3ccpn38qE6HX","ct":"WW3IpfyAgt392xmQp3uV0kk8RK7Ov7EcfkI7G95hStYtrbt9zCQNyQIyP8naorTwpNQR0N0nGQK8N7knkbSttC69+KMDZuoWbLnrvlPFj1qs3cl4aa+tlZUWLCS0XAA="},{"id":"b7a2459e72a6d8c4","iv":"K7PCocwP80mXDy6J","ct":"QHpItxaJK7AsAUgN4fVq1rG5pOx3gCqXJ6CX0ra3GC9ttOm97LJgewup119gbcQQjvGZyKSLIq/rxmF3iQ4GdaOXIlYZ9jlZRMnSLIDdIVu9+oxwEXq03vSH9g=="},{"id":"dab62bacc52f628d","iv":"awh9kM6p4YF26d97","ct":"gZsiqco7OnpBQFlcXkWJfJDLP1k7efKOwekMLQAgnYYCkkTH8do8qm/cpy7Pm4HCLaP8dY7O4ki2e971ch/p3pqmt9+ldiTJ3OEybh8eiEU7bMVpklXeR08="},{"id":"56dd192ee9a34eff","iv":"9jj96/uI9sKKRKT4","ct":"16JlNnHwF3MLg3L6UuQc3/lW5agBWD5ed32qJOKKDVsmi632QWg8OrD7HLjewdipCpN5aU9AcGGha6yLz7g10d/RYbBOCHoI5AuHQTQeVohC9K9hWeSMt9vN"},{"id":"508f6f4e3603ab25","iv":"2s6GuiBWs+x/IAOO","ct":"7vFbjQmUBGTt9i/jBATobaSdt5OlVsLFQ9NItxhaNL0cBOqaJEw+vuLXKAst35AI/7Geun0oNKuzdPIYHvt4VznF0QIEYdpPW20fpwNP+Hzglw=="},{"id":"7b0a22693698f841","iv":"djW8HTWgtDD/X6Sg","ct":"vduI2tgmBFh/KaIOKvm3isAuwTIdS6miMEk1pormtUzztblG3GNXQhgPnOhZQQLVa3A8L5dX0wBns7hZD2N9EuJhfLd/xrbP/ZK3uu22l+PVTA=="},{"id":"9d1b1084d8abd754","iv":"b6S0ptXFdnKx1PaG","ct":"2EIQ7Kw/7TYz7EpSVTAgzNQtYSPE+D10Q4N+NkuDyVsWATCfeuIhYtf62isYJr9uu3vhWDsZoDRSWGGr/BufN2PjW7gyw0enrCAe60YXZI2HHg=="},{"id":"f11675f7a1303942","iv":"0VmhgLkMgpyS4tCo","ct":"JvdCqFEPa8DtiydmIuY6b3vpmMwPJw2O8/3r/OpKAcISK6Mpmp/x7HpirF1JRHOkAKcCo8o9WH0I7H2ZBVnryANOnaf8fhrWi00="},{"id":"42611818e4f25325","iv":"QTkUWLBM4hzrTRr9","ct":"ARVkp6xNP7K/zl5XqxTFsxv24dai2KmXu9hDt3woZLAWsY70lVGGSZJ5+HNRQbjs+Py8TUOmXqhowakcalgJiY775IgPfBy1/5B4dN2b60GFSHZ1Kw=="},{"id":"611fcf3512c0e8c9","iv":"QPRQk7h3626u/F/8","ct":"6P+tUOp8KeZsRSEtvigWNwYO2anUEDt9wIHU6E0F1x45cwS4hoKprZKIGwPrABNouOdc+QAv1LOE2hqh2Qf50fAETvvoV5HQSeNEPZCt41E="},{"id":"09e0eda31c1a68e7","iv":"jPlKxUBGiMRztf+O","ct":"4nD71e+mJAPtwNiEkkMGX7kWCr02nHdPInS71OVycSJ40wrk/Si0YvkZHROazcSUdPRLR2pcHYvMXF2b7SMqPM1OG8/KujCbyf5isfpHBvA="},{"id":"002901d271043097","iv":"XAsl+rmnujbo8bTs","ct":"Kb9Kk/6HIkp7IRKiuUQy0qMV0NslUWXMC68+l09g2DvswZm4f3VeS9YuuZXkL6Mso1cxk7Y3qc9PaEHFNG5NTMk0hMhtwGpk4QQX9+nsyHq+"},{"id":"66439f1e7f87a2d4","iv":"uUOy6wPjoryRq8YG","ct":"zf8sopkSUtEOPtpPk5c/4C8S3AX9d+KecA4+z2ltg7CUai9FbjC1dfgMg6gqWpA7GSfzyYOdy209HX+z7gvthNuT9q38d5TscafR0L9qmrcHOCakh4cmB10="},{"id":"6b91c27d41ece019","iv":"X9NqquRKBWAcu1pX","ct":"GaCiPzYWAl6pnwbA6opcT4WFynUKZZ+SRNXglIpQCPBxJvmFyvk9oxc4K/KyamdDjUUwaPkdW+tu6aFwRA+3vIuvem1PmUpYVhS3uYPlf4/vnSZpf4TH"},{"id":"55d29755fd62d74e","iv":"Tz+/PwAx1F49rp6Y","ct":"HY99CqwQ+HJ97C/rIdD9NYePmSiphRFOZbiQP4BVoUxeSHvneBJfnpmVokV0vN04oZfZYVWGNglYOk1AEOSRfzuW9PPoslQWO5VLJ4zhOUai"},{"id":"1638d2771cd2b935","iv":"g97tOofr6ssbAPrw","ct":"pSvdQtlHFxgHlRJC36PqzoGeXRbf9VlIt4uXftf6JvzyUEcRYRqFy2HNEagBrSb+PTrECWTu/daRqSwts1Hl3sUBqszaCO9Xbv6sM3vEGib5xji53q5r"},{"id":"3c50e57ad0cb8203","iv":"p2hQiUtgO8MBfa0a","ct":"ixNxtY34lLmgiWjBPp/KXvMb/RnNMNdtNdJb9KS7kuVY1u4CUjrNol1oAE2B4xNMRgnhXgjd3COa6JQOmXDkoLS+/+xKD/ZItDHumBDSAnmkcOSc9A=="},{"id":"fa24f99031919739","iv":"fdQ1BWfRSeD+7Hh8","ct":"Rw/2QhsBdDNo0z67dyk8rPDPpmu20tSn1zN7sMtyUmNk0cw5P8kEQ7ZQ3czZbRCGZKb82SQlusA9aUUEmqV4UST19q4yJG1reDKGmYjX9qD86g=="},{"id":"960c50ae038776de","iv":"Evijqbp8zqtN/B3Z","ct":"0xkxvRCB9dW81SQrKMp5Db7NSdtfa6jzSNFcR4QFusPhz5e08jvTl2n7XCMzfj5oeJ9sS5RAMy7bMTVlY8/SOh/5n0mHecIAu3yJJPTEJvA="},{"id":"f2335d545d1a83ab","iv":"DQeVw8dqV6vApU6k","ct":"VXSlwbuZN+L77EjmSfL2/aNZwcASeSQt0xDIt8sk0qvmqqUL3MmBxDiiIBrmO+Q0r9vhtFkCX0ADFFWoBcV80LSJlfSP2euw4D+MWkWlyIgKypQY"},{"id":"3002d596325024a2","iv":"thOVPuvecgSeoyZt","ct":"K8rs9eqQO43O9LWXurfXZp5Kl0YcBuHP1PREY/ddzAVVluHuWiKXKnjCQTv6IuoZIbgql0AVhaHR9vWstg4YWlD1lwoqBk1OprkI+LkqMU4="},{"id":"f932e60c833a04dc","iv":"rWBRtRcczRMPJ1ek","ct":"KWreezNz8Me+Dv3X5+4ct0qUPhycw8AlIsQsHUCcQGrhrP/leEkHd4YnDo+sX5QC5fYEVBZRVpE9FInwUhpCtelfkWpAhylF+7R03YVF5IrZnmnT4xC6VSQ2"},{"id":"8626530f05bf266b","iv":"jYKXUBf58HJqwhaB","ct":"ePFhApc6hCncCqPLASDECY0BbwC+sYdNVwXwFyU1/9ar91SiMx92CzuJl8Qqsoy2SuvVTCO7VF4XncwDNUjqhG3tmpi3HFMzL/lGCE2SMYTzwTIgC7I9Ng=="},{"id":"68dd76c0b3d5771c","iv":"Td3gPR0/xRV8mH1l","ct":"mjeP1DwQ7NZrG+9HY9FkjE5pS8ZuOATPz0MLhSVpWDzyY9Pt0AwlJaxMBsftvIlS+pXfe7jIV2hhiVME0m930lvPGU7DhjzUtLLY/CIQaRoQzjsQguCFGiiJDWnY"},{"id":"3c0a6b62a065b9cb","iv":"Bzj8FXX3+No/Od43","ct":"d3ZmD4IYNEXQWDByBVuZs2nqxr0Oghd2xabo7fNSkz9MCkVLluZWj8rpFQbAJ8sLMiZnT4QpvXSx377fEFQv0PEkXNH6nLS82D5cQ0JO8v2G3qc="},{"id":"9e3e5f0a4970d353","iv":"0kWpOfo8BNWS+0Mr","ct":"gmXwKqUisBn9sbHvBlVDFg0/N/aA2J82uJlx8NzFc0hs0nmZv4zxV7Xczk8ahT3f+PfSom2fg/v8yW7QMZYs9Qyh1zR6qF2JtRx1zmYjkEwDkdayQC4dBQ=="},{"id":"d7188153420f7d3e","iv":"s4lnyksiC0AgrM/D","ct":"/WBlkT8fbm2bP4FmpuyezbzAH3ua7GVAhH+Nh6ZodRRRDebyFDbaKljWFvObzRg868mWOCfnkxo4SOcseKiQ0936XoojB/u+TlLWNG1eIgcKMw=="},{"id":"50f6e16fe06a9cf2","iv":"x+vUxWVgXxsMQ6sI","ct":"N975PiUAKjHJcmMrnt35Yobr9GhTGR4iOdTen8rpuN7Fc8CWerNWQCspRveXDDbsRV4MPlrtcKDvQVYLBMnOIF3tyR5NoI+mcIjffVGcCqaP5A=="},{"id":"ebf24517c2736aca","iv":"JBKeqMIqHFC3L8wI","ct":"uRXRz6aaj1rXYSrii0G9rd6MLRQQfqEE6RC7m7Np+ddte2GB8yVqel6ywMqHAe1Lm3D2HIi4Qd2bp4q562aN6UU9Tg+oPYRc3N0k/w=="},{"id":"176997ab533de5dc","iv":"De6IjQc3VzeWlXpp","ct":"wS590EVEU87GG6Li3etka0kkdc/9bG/N4wn1LrQDAkuJjVXTPVEl+GxydqP6dCyCDAuAraiD/8SYShnuoykxexVQDlHlvvyyEAoL2bQyUOh8"},{"id":"8aa0b7df5003e679","iv":"My4jTm4KBUucPkRp","ct":"lMmgIANW88sWNuGc5AW3u/fGe9In9I/RVndkQ5K0r1IqzdLahRv2hksj8TxITsBPgpYlWeJ2sQAeyGBi/YKGJXr5PzC9UiIYfkAWETMZGdpA"},{"id":"9f66d817e1bf067a","iv":"Q7c5tcOFQ1LCl1sE","ct":"mdgg4XVhovEQlQlOpJYZJoZXVilQGFr5AiuX/bPYgGEjA+KsE7ggxbYtZeWaGm9ffO9FBwmocnIRjk0v+gcGbFYDtcSPsmEXwjNhNBOrZ0ME"},{"id":"8d1c8b4cb89ac29d","iv":"t1XbX755xkVv8JxU","ct":"pI1uixGJggWbbIrp0Qdnddz0jYhbcvSVVZno+BgxoHk82GmHa/5WYC180CpibMun4p/YWqDw9ic/AmIwnSWnH8cF9Qj5VBjL83Xtz7s="},{"id":"5f1bc76111fc7715","iv":"8jsuZt1yi2GH/6/I","ct":"Nn/1c9Je3cZhhi9SFhQenWymFy/bGOQ95ShR1/VtcbR+kleoFj6vkCXR0eLzjpeixQ/l0y9cTPVMA7rXm4GIMblkOiZT1NV8ESlI6ZrN"},{"id":"baa63b10ff09197c","iv":"SF6la9e6Q+45ICNq","ct":"sAG3x0hlvVlsqyPNUt46trJznxWVmg5i831uXnI7wrIZUYKBudYxDvYmbT54tQxCelP9WXaLyiPZxIr7kbHcRc/ZQcQ1PxGRgxdx"},{"id":"0c15a7dee6518c79","iv":"bF1n+mqw31vyoz5N","ct":"wjJwjNkqq6fCsks8rs7/DDFo9YIxvnhjyMPEEjIbl6AyG24ljgAYhOr1iY1otLeQPAhMOoMtLr5Fs5dZ95yV7pM59EfuBy8sYFJPW/qx"},{"id":"d605d76ba2884f27","iv":"8gxx1+FptLEzZ+5l","ct":"4sRIwFuQSI9NU1NusMbgZwBI/3zAcf2UFDhSYLZLlGdTAUNjVPcYdf6Dq9chUEAuqbgIN/8PgPREdi92pNrASP5yJSAD38obWqpKHaytnjrncw=="},{"id":"387179ef17dc06d0","iv":"YFHgjSjLmPRHtYoM","ct":"+eeGNcU5eWjbbNdN/xcJCx5Oi3t4qbx6AZ85hb7RgM7ONJLw0RXk0+eGrwRRQls39n5muLexgouAC9IzAyDQlmBXw5JHMhoPTaDl6RsUZQ6I"},{"id":"bc48a03cd048b77d","iv":"FeLeXxiIM3+wDWcb","ct":"xPG0kci3JkQ4jQYHDE+TYRJzvYSZaNNiYEuZo7aKslk1dfMR/0jA8MsRZ6Wl3l7FCYCjL+xDHE2JBX3Hk8T/ejbOpS1NOBOdIDB49c2wDQcuBA=="},{"id":"e5e5945d32cae0ee","iv":"JeJhrBa6h9e/U3Gm","ct":"tl8ZOQNuUEvl5blhL4zsZXcCSl0G3R0ZU7sFGq0tp/y4j4+zp3m/qOP5McWhBzt4gUogfsQiJY+mM257OBTp0W7E+iTUAExS1Uw/3E3iYuYkYsM="},{"id":"d6b6565008ee2172","iv":"TSfUp2Veb341MuCx","ct":"vDs6jxkwtcLoQeMJ8zblJ2FiQsV7yVb1K1Db0sH8NM/5WyAGcSrQm6kNEz4g4jf6a+4ZyyJz9AzntdLpJN4OUPBe5KJlKbHT2FjcP1fg6racLUAlDg=="},{"id":"a9783af3a8db6b28","iv":"vpi5T9/c8eyJ+VoG","ct":"w/Yfo9A9HWT1sKSshsE4FZfBT/nPF1kbw9+sZ3NLMtjz46+2akGhTkXa2o0KPmNtzoFnVJFI5ccV3/rxWk58Wu6WHWhcLXsoY8ir"},{"id":"81eece8f8a9d9c08","iv":"f0NpvtpZsMOABNOD","ct":"vKLbRgPirNVjTjCeBmjcwUv4w/1IJ4Eu2eLlUXEzC7I4qAu3ST8c+v6y8ZEbkUO1PK3M0CwBHymW2+6DEyfg3Zz5Mcdkr0goxOCdB1EmpvQDHt+6plkZ0hjztvFd9A=="}]};
    const DEFAULT_GUESTS = [];

    // ====== KẾT NỐI KHO LƯU TRỮ BÊN THỨ BA (tùy chọn) ======
    // Dán địa chỉ Web App (dạng https://script.google.com/macros/s/.../exec) vào endpoint.
    // Để trống thì trang chỉ lưu phản hồi trong trình duyệt của từng khách.
    const BACKEND = { endpoint: 'cloud' }; // phản hồi được lưu qua máy chủ của trang (Lovable Cloud)
    const STORAGE_KEY_GUESTS = 'tamnha_grad_guests_v2';
    const STORAGE_KEY_EVENT = 'tamnha_grad_event_v2';
    const STORAGE_KEY_RSVP = 'tamnha_grad_rsvp_v2';

    let eventData = { ...DEFAULT_EVENT, ...loadStorage(STORAGE_KEY_EVENT, {}) };
    let rsvpMap = loadStorage(STORAGE_KEY_RSVP, {});
    let guests = loadStorage(STORAGE_KEY_GUESTS, DEFAULT_GUESTS.map(g => ({ ...g })));
    let currentGuest = null;
    let editingCode = null;
    let countdownTimer = null;

    function loadStorage(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return fallback;
        return JSON.parse(raw) || fallback;
      } catch (e) {
        return fallback;
      }
    }

    function saveStorage(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
    }

    function normalizeCode(str) {
      return String(str || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    }

    function escapeHtml(str) {
      return String(str || '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;')
        .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function showToast(msg, type = 'success') {
      const container = document.getElementById('toastContainer');
      const el = document.createElement('div');
      const palette = type === 'error'
        ? 'bg-rose-700 text-white'
        : 'bg-olivedark text-creamivory border border-sage/40';
      el.className = `px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium shadow-xl ${palette} flex items-center gap-2 transition-all duration-300 opacity-0 translate-y-2`;
      el.textContent = msg;
      container.appendChild(el);
      requestAnimationFrame(() => el.classList.remove('opacity-0', 'translate-y-2'));
      setTimeout(() => {
        el.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => el.remove(), 300);
      }, 2600);
    }

    function firePastelConfetti() {
      if (typeof confetti !== 'function') return;
      confetti({
        particleCount: 60,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#F9E280', '#E1F492', '#F8F9D7', '#91AD6C', '#FFFFFF']
      });
    }

    function applyImages() {
      const envImg = document.getElementById('envelopePhotoImg');
      const envSrc = eventData.photoEnvDataUrl || DEFAULT_ENVELOPE_IMG;
      if (envImg) envImg.src = envSrc;
      const envPrev = document.getElementById('adminEnvPreview'); if (envPrev) envPrev.src = envSrc;
      const src = eventData.photoDataUrl || DEFAULT_BOUQUET_IMG;
      document.getElementById('graduatePhotoImg').src = src;
      document.getElementById('adminPhotoPreview').src = src;
    }

    function renderDemoCodes() {
      const row = document.getElementById('demoCodesRow');
      if (!row) return;
      const sample = guests.slice(0, 4);
      if (sample.length === 0) {
        row.innerHTML = '<span class="text-xs text-muted">Chưa có mã nào.</span>';
        return;
      }
      row.innerHTML = sample.map(g => `
        <button type="button" data-quick-code="${escapeHtml(g.code)}"
          class="px-3 py-1 rounded-sm bg-white hover:bg-limepastel/80 border border-dashed border-sage/50 text-xs font-mono font-bold text-olive shadow-xs transition cursor-pointer">
          ${escapeHtml(g.code)}
        </button>
      `).join('');
      row.querySelectorAll('[data-quick-code]').forEach(btn => {
        btn.addEventListener('click', () => {
          const code = btn.getAttribute('data-quick-code');
          document.getElementById('codeInput').value = code;
          openInvitationByCode(code);
        });
      });
    }

    async function decryptGuest(code) {
      try {
        if (!window.crypto || !crypto.subtle) return null;
        const enc = new TextEncoder();
        const b64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
        const km = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
        const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: b64(ENC_GUESTS.salt), iterations: ENC_GUESTS.iter }, km, 320));
        const id = Array.from(bits.slice(0, 8)).map(b => b.toString(16).padStart(2, '0')).join('');
        const rec = ENC_GUESTS.rec.find(r => r.id === id);
        if (!rec) return null;
        const key = await crypto.subtle.importKey('raw', bits.slice(8, 40), 'AES-GCM', false, ['decrypt']);
        const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(rec.iv) }, key, b64(rec.ct));
        const o = JSON.parse(new TextDecoder().decode(pt));
        return { code: o.c, name: o.n, time: o.t, note: o.o || '', rsvp: rsvpMap[o.c] || null };
      } catch (e) { return null; }
    }

    async function openInvitationByCode(rawCode) {
      const code = normalizeCode(rawCode);
      const errorEl = document.getElementById('codeError');
      const gateCard = document.getElementById('gateCard');

      if (!code) {
        errorEl.textContent = 'Bạn vui lòng nhập mã mời nhé!';
        errorEl.classList.remove('hidden');
        gateCard.classList.remove('animate-shake');
        void gateCard.offsetWidth;
        gateCard.classList.add('animate-shake');
        return;
      }

      let found = guests.find(g => normalizeCode(g.code) === code);
      // Danh sách khách dùng chung (tải lên từ file) được ưu tiên hơn danh sách có sẵn trong thiệp
      if (!found && code.length <= 20) {
        try {
          const r = await lookupGuest({ data: { code } });
          if (r && r.guest) found = { ...r.guest, rsvp: rsvpMap[r.guest.code] || null };
          sharedListOn = !!(r && r.hasList);
        } catch (e) {}
      }
      // Khi đã có danh sách tải lên từ file thì chỉ danh sách đó có hiệu lực
      if (!found && !sharedListOn) found = await decryptGuest(code);
      // Chủ lễ nhập mật khẩu quản trị vào ô mã mời để vào thẳng phần quản trị
      if (!found) {
        const rawKey = String(rawCode || '').trim();
        if (rawKey && await tryUnlock(rawKey, true)) {
          errorEl.classList.add('hidden');
          document.getElementById('codeInput').value = '';
          openAdminModal();
          return;
        }
      }
      if (!found) {
        errorEl.textContent = `Không tìm thấy mã "${code}". Bạn kiểm tra lại giúp Nhã nhé!`;
        errorEl.classList.remove('hidden');
        gateCard.classList.remove('animate-shake');
        void gateCard.offsetWidth;
        gateCard.classList.add('animate-shake');
        return;
      }

      errorEl.classList.add('hidden');
      currentGuest = found;
      renderInvitationCard(found);

      document.getElementById('gateView').classList.add('hidden');
      const cardView = document.getElementById('cardView');
      cardView.classList.remove('hidden');
      cardView.classList.remove('animate-spread');
      void cardView.offsetWidth;
      cardView.classList.add('animate-spread');

      firePastelConfetti();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function sanitizePhoneDigits(phone) {
      return String(phone || '').replace(/[^\d]/g, '');
    }

    function renderContacts() {
      const grid = document.getElementById('contactCardsGrid');
      if (!grid) return;
      const items = [];
      const hostDigits = sanitizePhoneDigits(eventData.hostPhone);
      const supportDigits = sanitizePhoneDigits(eventData.supportPhone);

      if (eventData.hostPhone && eventData.hostPhone.trim()) {
        items.push({
          role: 'Chủ lễ',
          name: eventData.graduateName || 'Đặng Tâm Nhã',
          phone: eventData.hostPhone.trim(),
          digits: hostDigits
        });
      }
      if (eventData.supportPhone && eventData.supportPhone.trim()) {
        items.push({
          role: 'Người hỗ trợ đón khách',
          name: (eventData.supportName && eventData.supportName.trim()) || 'Hỗ trợ lễ tốt nghiệp',
          phone: eventData.supportPhone.trim(),
          digits: supportDigits
        });
      }

      if (items.length === 0) {
        grid.innerHTML = `
          <div class="sm:col-span-2 rounded-xl bg-creamivory/70 border border-dashed border-sage/40 px-4 py-3 text-xs text-muted flex flex-wrap items-center justify-between gap-2">
            <span>${isOwner ? 'Chưa điền SĐT chủ lễ hoặc người hỗ trợ. Bạn có thể tự cập nhật trong mục <strong>Quản lý khách → Thông tin lễ &amp; Ảnh</strong>.' : 'Chủ lễ sẽ sớm cập nhật số liên hệ.'}</span>
          </div>`;
        return;
      }

      grid.innerHTML = items.map(it => `
        <div class="rounded-xl bg-white border border-sage/30 p-3.5 flex items-center justify-between gap-3 shadow-xs">
          <div class="min-w-0">
            <p class="text-[10px] uppercase tracking-wider font-semibold text-sagedeep">${escapeHtml(it.role)}</p>
            <p class="text-sm font-bold text-ink truncate">${escapeHtml(it.name)}</p>
            <p class="text-xs font-mono text-muted mt-0.5">${escapeHtml(it.phone)}</p>
          </div>
          <div class="flex items-center gap-1.5 shrink-0 no-print">
            <a href="tel:${escapeHtml(it.digits || it.phone)}"
              class="btn-olive inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold">
              <i data-lucide="phone" class="w-3 h-3"></i>
              <span>Gọi</span>
            </a>
            ${it.digits ? `<a href="https://zalo.me/${escapeHtml(it.digits)}" target="_blank" rel="noopener noreferrer"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-limepastel/80 hover:bg-butter border border-sage/35 text-[11px] font-semibold text-ink transition">
              <span>Zalo</span>
            </a>` : ''}
          </div>
        </div>
      `).join('');

      refreshIcons();
    }

    function renderInvitationCard(guest) {
      document.getElementById('guestNameDisplay').textContent = guest.name;
      document.getElementById('guestNamePostcard').textContent = guest.name;
      document.getElementById('guestCodeBadge').textContent = `Mã: ${guest.code}`;
      document.getElementById('graduateNameDisplay').textContent = eventData.graduateName;
      document.getElementById('graduateNamePolaroid').textContent = eventData.graduateName;
      document.getElementById('eventDateDisplay').textContent = eventData.dateDisplay;
      document.getElementById('guestTimeDisplay').textContent = guest.time || 'Trong ngày 27/12';
      document.getElementById('eventLocationDisplay').textContent = eventData.location;
      document.getElementById('eventAddressDisplay').textContent = eventData.address || '';
      (function () {
        const parts = String(eventData.location || '').split('•').map(function (t) { return t.trim(); });
        document.getElementById('stackTopPlace').textContent = parts[0] || '';
        document.getElementById('stackTopTime').textContent = guest.time || '';
        document.getElementById('stackSideLeft').textContent = parts[1] || '';
        document.getElementById('stackSideRight').textContent = eventData.dateDisplay || '';
      })();
      (function () {
        const box = document.getElementById('generalInviteMsg'); box.innerHTML = '';
        String(eventData.message || '').split(/\n\s*\n/).forEach(function (par) {
          par = par.trim(); if (!par) return;
          const el = document.createElement('p'); el.textContent = par;
          el.className = par.charAt(0) === '(' ? 'mt-3 text-sm sm:text-base italic text-muted' : 'mt-3 first:mt-0';
          box.appendChild(el);
        });
      })();

      applyImages();
      renderContacts();

      const noteBox = document.getElementById('guestNoteBox');
      if (guest.note && guest.note.trim()) {
        document.getElementById('guestNoteDisplay').textContent = `“${guest.note.trim()}”`;
        noteBox.classList.remove('hidden');
      } else {
        noteBox.classList.add('hidden');
      }

      updateRsvpUI(guest.rsvp);
      startCountdown(guest.time);
    }

    function updateRsvpUI(status) {
      const statusEl = document.getElementById('rsvpStatusText');
      const yesBtn = document.getElementById('rsvpYesBtn');
      const noBtn = document.getElementById('rsvpNoBtn');

      yesBtn.classList.remove('ring-2', 'ring-olive/40', 'opacity-65');
      noBtn.classList.remove('ring-2', 'ring-olive/30', 'opacity-65', 'bg-butter/60');

      if (status === 'yes') {
        statusEl.className = 'mt-2 text-xs font-medium px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 bg-limepastel/85 text-ink border border-sage/35';
        statusEl.textContent = 'Cảm ơn bạn đã xác nhận! Hẹn gặp bạn ngày 27/12 nhé.';
        statusEl.classList.remove('hidden');
        yesBtn.classList.add('ring-2', 'ring-olive/40');
        noBtn.classList.add('opacity-65');
      } else if (status === 'no') {
        statusEl.className = 'mt-2 text-xs font-medium px-3 py-1.5 rounded-lg inline-flex items-center gap-1.5 bg-creamivory text-muted border border-sage/30';
        statusEl.textContent = 'Tiếc quá! Dù không gặp trực tiếp nhưng Nhã luôn trân trọng tình cảm của bạn.';
        statusEl.classList.remove('hidden');
        noBtn.classList.add('bg-butter/60', 'ring-2', 'ring-olive/30');
        yesBtn.classList.add('opacity-65');
      } else {
        statusEl.classList.add('hidden');
      }
    }

    function parseStartHourMinute(timeStr) {
      const match = String(timeStr || '').match(/(\d{1,2})(?:\s*[:hH]\s*(\d{2})|\s*[hH])?/);
      if (match) {
        const h = parseInt(match[1], 10);
        const m = match[2] ? parseInt(match[2], 10) : 0;
        if (!Number.isNaN(h) && h >= 0 && h <= 23) {
          return { h, m: (!Number.isNaN(m) && m >= 0 && m <= 59) ? m : 0 };
        }
      }
      return { h: 8, m: 30 };
    }

    function startCountdown(timeStr) {
      if (countdownTimer) clearInterval(countdownTimer);
      const { h, m } = parseStartHourMinute(timeStr);
      const target = new Date(`${eventData.dateISO || '2026-12-27'}T${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00+07:00`).getTime();

      const update = () => {
        const diff = target - Date.now();
        const grid = document.getElementById('countdownGrid');
        const doneMsg = document.getElementById('countdownDoneMsg');
        if (diff <= 0) {
          grid.classList.add('hidden');
          doneMsg.classList.remove('hidden');
          clearInterval(countdownTimer);
          return;
        }
        grid.classList.remove('hidden');
        doneMsg.classList.add('hidden');
        document.getElementById('cdDays').textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
        document.getElementById('cdHours').textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
        document.getElementById('cdMins').textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
        document.getElementById('cdSecs').textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
      };
      update();
      countdownTimer = setInterval(update, 1000);
    }

    function downloadICS(guest) {
      const dateCompact = (eventData.dateISO || '2026-12-27').replace(/-/g, '');
      const parts = String(guest.time || '').split(/[-–—]/).map(p => p.trim()).filter(Boolean);
      const s = parseStartHourMinute(parts[0] || '08:30');
      const e = parts[1] ? parseStartHourMinute(parts[1]) : { h: Math.min(23, s.h + 1), m: s.m };
      const fmt = t => `${String(t.h).padStart(2, '0')}${String(t.m).padStart(2, '0')}00`;
      const escIcs = v => String(v || '').replace(/\\/g, '\\\\').replace(/\r?\n/g, ' ').replace(/;/g, '\\;').replace(/,/g, '\\,');

      const ics = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TamNhaGraduation//VI', 'BEGIN:VEVENT',
        `DTSTART;TZID=Asia/Ho_Chi_Minh:${dateCompact}T${fmt(s)}`,
        `DTEND;TZID=Asia/Ho_Chi_Minh:${dateCompact}T${fmt(e)}`,
        `SUMMARY:${escIcs('Lễ Tốt Nghiệp của ' + eventData.graduateName)}`,
        `DESCRIPTION:${escIcs(`Thân mời ${guest.name} (Mã: ${guest.code}). Giờ hẹn riêng: ${guest.time}. ${guest.note || ''}`)}`,
        `LOCATION:${escIcs(eventData.location + (eventData.address ? ' - ' + eventData.address : ''))}`,
        'END:VEVENT', 'END:VCALENDAR'
      ].join('\r\n');

      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const gcal = () => {
        const q = new URLSearchParams({ action: 'TEMPLATE', text: 'Lễ Tốt Nghiệp của ' + eventData.graduateName,
          dates: `${dateCompact}T${fmt(s)}/${dateCompact}T${fmt(e)}`, ctz: 'Asia/Ho_Chi_Minh',
          location: eventData.location + (eventData.address ? ' - ' + eventData.address : ''),
          details: `Giờ hẹn riêng: ${guest.time}. ${guest.note || ''}` });
        window.open('https://calendar.google.com/calendar/render?' + q.toString(), '_blank', 'noopener');
        showToast('Đang mở Google Lịch để thêm sự kiện!');
      };
      saveBlob(blob, `TotNghiep_DangTamNha_${guest.code}.ics`, 'Đã lưu file lịch hẹn ngày 27/12!', gcal);
    }

    function copyText(text, successMsg) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => fallbackCopy(text, successMsg));
      } else {
        fallbackCopy(text, successMsg);
      }
    }

    function fallbackCopy(text, successMsg) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); showToast(successMsg); }
      catch (e) { showToast('Không thể sao chép tự động', 'error'); }
      ta.remove();
    }

    let isOwner = false;
    function openAdminModal() {
      if (!isOwner) return;
      document.getElementById('adminModal').classList.remove('hidden');
      renderAdminTable(); fillEventForm(); applyImages(); setAdminTab('guests'); refreshRsvp();
    }

    function closeAdminModal() {
      document.getElementById('adminModal').classList.add('hidden');
    }

    function setAdminTab(tabName) {
      ['guests', 'import', 'event', 'rsvp'].forEach(name => {
        document.getElementById(`tab-${name}`).classList.toggle('hidden', name !== tabName);
      });
      document.querySelectorAll('.admin-tab').forEach(btn => {
        const active = btn.getAttribute('data-admin-tab') === tabName;
        btn.className = active
          ? 'admin-tab px-3.5 py-2 text-xs sm:text-sm font-bold rounded-t-xl border-b-2 border-olive text-ink bg-[#FAF8F0] shadow-sm transition whitespace-nowrap cursor-pointer'
          : 'admin-tab px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-t-xl border-b-2 border-transparent text-muted hover:text-ink hover:bg-[#FAF8F0]/60 transition whitespace-nowrap cursor-pointer';
      });
    }

    function renderAdminTable() {
      const tbody = document.getElementById('adminGuestTbody');
      const query = (document.getElementById('adminSearch').value || '').trim().toLowerCase();
      document.getElementById('adminGuestCount').textContent = String(guests.length);

      const filtered = guests.filter(g => !query ||
        g.code.toLowerCase().includes(query) || g.name.toLowerCase().includes(query) ||
        (g.time || '').toLowerCase().includes(query));

      if (filtered.length === 0) {
        tbody.innerHTML = guests.length === 0
          ? `<tr><td colspan="5" class="px-4 py-6 text-center text-muted text-xs sm:text-sm leading-relaxed">Chưa có danh sách khách trên web.<br>${ENC_GUESTS.rec.length} khách có sẵn trong thiệp gốc vẫn mở thiệp được bằng mã của họ, nhưng thông tin của từng người bị khóa bằng chính mã mời nên không hiện ở đây.<br>Để xem và sửa, bạn tải file Google Sheet lên ở thẻ <strong>Nhập / Xuất file</strong>.</td></tr>`
          : '<tr><td colspan="5" class="px-4 py-6 text-center text-muted text-xs sm:text-sm">Không có khách mời nào phù hợp.</td></tr>';
        return;
      }

      // Phản hồi khách đã gửi về kho lưu trữ được ưu tiên hơn trạng thái lưu trên máy này.
      const answered = Object.fromEntries(rsvpLatest().map(r => [normalizeCode(r.code), r.status]));
      tbody.innerHTML = filtered.map(g => {
        const status = answered[normalizeCode(g.code)] || g.rsvp;
        const badge = status === 'yes'
          ? '<span class="px-2 py-0.5 rounded-full bg-limepastel text-ink text-[11px] font-semibold">Sẽ đến</span>'
          : status === 'no'
            ? '<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[11px] font-semibold">Bận</span>'
            : '<span class="px-2 py-0.5 rounded-full bg-sage/15 text-muted text-[11px]">Chưa rõ</span>';
        return `
          <tr class="hover:bg-creamivory/60 transition">
            <td class="px-3.5 py-2.5 font-mono font-bold text-olive">${escapeHtml(g.code)}</td>
            <td class="px-3.5 py-2.5"><div class="font-semibold text-ink">${escapeHtml(g.name)}</div></td>
            <td class="px-3.5 py-2.5 text-ink whitespace-nowrap">${escapeHtml(g.time)}</td>
            <td class="px-3.5 py-2.5 text-center">${badge}</td>
            <td class="px-3.5 py-2.5 text-right whitespace-nowrap">
              <div class="inline-flex items-center gap-1">
                <button type="button" data-action="preview" data-code="${escapeHtml(g.code)}" title="Xem thiệp" class="p-1.5 rounded-lg hover:bg-limepastel/70 text-sagedeep cursor-pointer"><i data-lucide="eye" class="w-4 h-4"></i></button>
                <button type="button" data-action="copy" data-code="${escapeHtml(g.code)}" title="Copy tin nhắn mời + mã" class="p-1.5 rounded-lg hover:bg-butter/70 text-sagedeep cursor-pointer"><i data-lucide="copy" class="w-4 h-4"></i></button>
                <button type="button" data-action="edit" data-code="${escapeHtml(g.code)}" title="Sửa" class="p-1.5 rounded-lg hover:bg-sage/20 text-ink cursor-pointer"><i data-lucide="pencil" class="w-4 h-4"></i></button>
                <button type="button" data-action="delete" data-code="${escapeHtml(g.code)}" title="Xóa" class="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600 cursor-pointer"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
              </div>
            </td>
          </tr>`;
      }).join('');

      refreshIcons();

      tbody.querySelectorAll('button[data-action]').forEach(btn => {
        btn.addEventListener('click', () => {
          const action = btn.getAttribute('data-action');
          const code = btn.getAttribute('data-code');
          const guest = guests.find(g => g.code === code);
          if (!guest) return;
          if (action === 'preview') { closeAdminModal(); openInvitationByCode(guest.code); }
          else if (action === 'copy') {
            const base = window.location.href.split('#')[0].split('?')[0];
            copyText(`Nhã thân mời ${guest.name} đến dự lễ tốt nghiệp ngày 27/12/2026 (${guest.time})! Mã mở thiệp của bạn là: ${guest.code}\nLink thiệp: ${base}#ma-${encodeURIComponent(guest.code)}`, `Đã copy lời mời & mã ${guest.code}!`);
          } else if (action === 'edit') { startEditGuest(guest); }
          else if (action === 'delete') {
            if (editingCode === code) resetGuestForm();
            guests = guests.filter(g => g.code !== code);
            saveGuestsEverywhere(); renderAdminTable(); renderDemoCodes();
            if (currentGuest && currentGuest.code === code) {
              currentGuest = null;
              document.getElementById('cardView').classList.add('hidden');
              document.getElementById('gateView').classList.remove('hidden');
            }
            showToast(`Đã xóa khách mời ${code}`);
          }
        });
      });
    }

    function startEditGuest(guest) {
      editingCode = guest.code;
      document.getElementById('fCode').value = guest.code;
      document.getElementById('fName').value = guest.name;
      document.getElementById('fTime').value = guest.time;
      document.getElementById('fNote').value = guest.note || '';
      document.getElementById('guestFormTitle').innerHTML = '<i data-lucide="pencil" class="w-4 h-4 text-sagedeep"></i><span>Chỉnh sửa khách mời</span>';
      document.getElementById('guestFormSubmitLabel').textContent = 'Cập nhật';
      document.getElementById('cancelEditBtn').classList.remove('hidden');
      refreshIcons();
      document.getElementById('fName').focus();
    }

    function resetGuestForm() {
      editingCode = null;
      document.getElementById('guestForm').reset();
      document.getElementById('guestFormTitle').innerHTML = '<i data-lucide="user-plus" class="w-4 h-4 text-sagedeep"></i><span>Thêm khách mời mới</span>';
      document.getElementById('guestFormSubmitLabel').textContent = 'Lưu khách mời';
      document.getElementById('cancelEditBtn').classList.add('hidden');
      refreshIcons();
    }

    function fillEventForm() {
      document.getElementById('eGradName').value = eventData.graduateName;
      document.getElementById('eDateText').value = eventData.dateDisplay;
      document.getElementById('eLocation').value = eventData.location;
      document.getElementById('eAddress').value = eventData.address || '';
      document.getElementById('eMessage').value = eventData.message;
      document.getElementById('eHostPhone').value = eventData.hostPhone || '';
      document.getElementById('eSupportName').value = eventData.supportName || '';
      document.getElementById('eSupportPhone').value = eventData.supportPhone || '';
    }

    function splitCsvLine(line, sep) {
      const out = [];
      let cur = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
          else inQuotes = !inQuotes;
        } else if (ch === sep && !inQuotes) {
          out.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
      out.push(cur.trim());
      return out;
    }

    function applyBulkImport(mode) {
      const items = rowsToGuests(textToRows(document.getElementById('bulkImportText').value));
      if (items.length === 0) { showToast('Chưa có dòng dữ liệu hợp lệ (cần ít nhất: code, tên)', 'error'); return; }
      document.getElementById('bulkImportText').value = '';
      if (mode === 'replace') {
        guests = items.map(g => ({ ...g, rsvp: rsvpMap[g.code] || null }));
        renderAdminTable(); renderDemoCodes();
        saveGuestsEverywhere().then(ok => { if (ok) showToast(`Đã thay danh sách bằng ${items.length} khách mời!`); });
        setAdminTab('guests');
      } else importGuestItems(items, 'danh sách đã dán', false);
    }

    // ---------- Kho lưu trữ phản hồi tham dự ----------
    let adminKey = '';
    try { adminKey = sessionStorage.getItem('tamnha_admin_key') || ''; } catch (e) {}
    let rsvpRows = [];
    function backendOn() { return !!(BACKEND.endpoint && BACKEND.endpoint.trim()); }
    async function backendPost(payload) {
      try {
        return await saveRsvp({ data: { code: normalizeCode(payload.code), name: String(payload.name || '').slice(0, 120), time: String(payload.time || '').slice(0, 60), status: payload.status } });
      } catch (e) { return null; }
    }
    async function backendList(key) {
      try {
        if (!key) return null;
        const j = await listRsvps({ data: { key } });
        return j && j.ok && Array.isArray(j.rows) ? j.rows : null;
      } catch (e) { return null; }
    }
    function sendRsvpToBackend(status) {
      if (!backendOn() || !currentGuest) return;
      backendPost({ action: 'rsvp', code: currentGuest.code, name: currentGuest.name, time: currentGuest.time, status })
        .then(r => { if (!(r && r.ok)) showToast('Chưa gửi được phản hồi, bạn thử bấm lại sau nhé!', 'error'); });
    }
    function rsvpLatest() {
      const map = {};
      rsvpRows.forEach(r => { const k = normalizeCode(r.code); if (!map[k] || String(r.ts || '') >= String(map[k].ts || '')) map[k] = r; });
      return Object.values(map).sort((a, b) => String(b.ts || '').localeCompare(String(a.ts || '')));
    }
    function renderRsvpPanel() {
      const stats = document.getElementById('rsvpStats'), list = document.getElementById('rsvpList'), note = document.getElementById('rsvpBackendNote');
      if (!stats) return;
      const rows = rsvpLatest();
      const yes = rows.filter(r => r.status === 'yes').length, no = rows.filter(r => r.status === 'no').length;
      const total = Math.max(guests.length || ENC_GUESTS.rec.length, rows.length);
      const box = (n, label, cls) => `<div class="rounded-xl border p-3 text-center ${cls}"><p class="text-2xl font-bold">${n}</p><p class="text-[11px] font-semibold">${label}</p></div>`;
      stats.innerHTML = box(yes, 'Sẽ đến', 'bg-limepastel/50 border-sage/40 text-olive') + box(no, 'Không đến được', 'bg-white border-sage/30 text-muted') + box(Math.max(total - yes - no, 0), 'Chưa trả lời', 'bg-creamivory/70 border-sage/30 text-ink');
      if (!backendOn()) {
        note.textContent = 'Chưa kết nối kho lưu trữ: điền BACKEND.endpoint trong mã trang.';
        list.innerHTML = '<p class="p-4 text-xs text-muted">Chưa có dữ liệu. Sau khi kết nối kho lưu trữ, phản hồi của khách sẽ hiện ở đây.</p>';
        return;
      }
      note.textContent = rows.length ? `${rows.length} phản hồi` : 'Chưa có ai phản hồi.';
      list.innerHTML = rows.map(r => {
        const badge = r.status === 'yes' ? '<span class="px-2 py-0.5 rounded-sm bg-limepastel text-olive text-[11px] font-bold">Sẽ đến</span>' : '<span class="px-2 py-0.5 rounded-sm bg-paper border border-sage/40 text-muted text-[11px] font-bold">Bận</span>';
        const when = r.ts ? new Date(r.ts).toLocaleString('vi-VN') : '';
        return `<div class="px-3 py-2 flex items-center justify-between gap-3"><div class="min-w-0"><p class="text-sm font-semibold text-ink truncate">${escapeHtml(r.name || '')}</p><p class="text-[11px] text-muted font-mono truncate">${escapeHtml(r.code || '')} · ${escapeHtml(r.time || '')}${when ? ' · ' + escapeHtml(when) : ''}</p></div>${badge}</div>`;
      }).join('') || '<p class="p-4 text-xs text-muted">Chưa có ai phản hồi.</p>';
    }
    async function refreshRsvp() {
      if (backendOn()) {
        const rows = await backendList(adminKey);
        if (rows === null) { showToast('Không tải được phản hồi, kiểm tra khóa hoặc kết nối.', 'error'); }
        else rsvpRows = rows;
      }
      renderRsvpPanel();
      renderAdminTable();
    }
    function setKeyErr(t) { const e = document.getElementById('adminKeyErr'); e.textContent = t; e.classList.toggle('hidden', !t); }
    // ---------- Danh sách khách dùng chung ----------
    let cloudGuestsReady = false;
    let sharedListOn = false;
    async function loadCloudGuests(key) {
      try {
        const r = await listGuests({ data: { key } });
        if (!(r && r.ok)) return;
        if (r.guests.length > 0) {
          guests = r.guests.map(g => ({ ...g, rsvp: rsvpMap[g.code] || null }));
          saveStorage(STORAGE_KEY_GUESTS, guests);
        }
        cloudGuestsReady = true;
        renderAdminTable(); renderDemoCodes();
      } catch (e) {}
    }
    async function pushGuestsToCloud() {
      if (!isOwner || !adminKey) return true;
      if (!cloudGuestsReady) { showToast('Chưa kết nối được danh sách chung, thay đổi mới chỉ lưu trên máy này.', 'error'); return false; }
      let r = null;
      try {
        r = await saveGuests({ data: { key: adminKey, guests: guests.map(g => ({ code: normalizeCode(g.code).slice(0, 20), name: String(g.name || '').slice(0, 120), time: String(g.time || '').slice(0, 60), note: String(g.note || '').slice(0, 600) })).filter(g => g.code) } });
      } catch (e) {}
      if (!(r && r.ok)) { showToast('Chưa lưu được danh sách lên web, bạn thử lại nhé!', 'error'); return false; }
      return true;
    }
    function saveGuestsEverywhere() { saveStorage(STORAGE_KEY_GUESTS, guests); return pushGuestsToCloud(); }
    async function importGuestItems(items, sourceName, exact) {
      if (items.length === 0) { showToast('Không thấy dòng nào hợp lệ (cần cột mã và tên).', 'error'); return; }
      const res = exact ? syncGuests(guests, items) : mergeGuests(guests, items);
      guests = res.guests.map(g => ({ ...g, rsvp: g.rsvp || null }));
      renderAdminTable(); renderDemoCodes();
      const ok = await saveGuestsEverywhere();
      if (ok) showToast(`Đã đồng bộ ${sourceName}: ${res.added} khách mới, ${res.updated} cập nhật, ${res.unchanged} giữ nguyên${exact ? `, ${res.removed} đã xóa` : ''}.`);
      setAdminTab('guests');
    }

    // Đăng xuất quản trị: máy này trở lại là khách, không còn giữ danh sách hay phản hồi.
    function logoutAdmin() {
      adminKey = ''; isOwner = false; rsvpRows = []; cloudGuestsReady = false;
      try { sessionStorage.removeItem('tamnha_admin_key'); } catch (e) {}
      guests = [];
      try { localStorage.removeItem(STORAGE_KEY_GUESTS); } catch (e) {}
      closeAdminModal();
      document.getElementById('adminKeyModal').classList.add('hidden');
      document.getElementById('adminBar').style.display = 'none';
      document.getElementById('adminGuestTbody').innerHTML = '';
      document.getElementById('rsvpList').innerHTML = '';
      document.getElementById('rsvpStats').innerHTML = '';
      if (countdownTimer) clearInterval(countdownTimer);
      currentGuest = null;
      document.getElementById('cardView').classList.add('hidden');
      document.getElementById('gateView').classList.remove('hidden');
      document.getElementById('codeInput').value = '';
      renderDemoCodes();
      showToast('Đã đăng xuất quản trị.');
    }

    async function tryUnlock(key, silent) {
      if (!backendOn()) { if (!silent) setKeyErr('Chưa cấu hình kho lưu trữ (BACKEND.endpoint).'); return false; }
      const rows = await backendList(key);
      if (rows === null) { if (!silent) setKeyErr('Khóa không đúng hoặc không kết nối được.'); return false; }
      adminKey = key; try { sessionStorage.setItem('tamnha_admin_key', key); } catch (e) {}
      rsvpRows = rows; isOwner = true;
      await loadCloudGuests(key);
      document.getElementById('adminBar').style.display = '';
      document.getElementById('adminKeyModal').classList.add('hidden');
      if (!silent) openAdminModal();
      return true;
    }

    async function saveBlob(blob, filename, okMsg, fallback) {
      if (typeof claude === 'undefined') {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = filename;
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500);
        if (okMsg) showToast(okMsg); return;
      }
      let dl = null;
      try { dl = await claude.use('downloads'); } catch (e) {}
      if (!dl) { if (fallback) fallback(); else showToast('Chức năng tải file chưa dùng được ở trang này, bạn chụp màn hình giúp nhé!', 'error'); return; }
      try { await dl.save({ filename, data: blob }); if (okMsg) showToast(okMsg); }
      catch (e) { if (!e || e.code !== 'declined') showToast('Không lưu được file, bạn thử lại nhé!', 'error'); }
    }

    function exportCSV(rows, filename) {
      const header = 'code,name,time,note,rsvp';
      const body = rows.map(g => [g.code, g.name, g.time, g.note || '', g.rsvp || ''].map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
      const blob = new Blob(['\uFEFF' + header + '\n' + body], { type: 'text/csv;charset=utf-8;' });
      saveBlob(blob, filename, 'Đã lưu file CSV!');
    }

    (() => {
      applyImages();
      renderContacts();
      renderDemoCodes();
      refreshIcons();

      document.getElementById('codeForm').addEventListener('submit', e => {
        e.preventDefault();
        openInvitationByCode(document.getElementById('codeInput').value);
      });
      // Khách bấm mở thiệp trước khi trang tải xong: mở ngay khi sẵn sàng.
      if (document.getElementById('codeForm').dataset.pending) {
        delete document.getElementById('codeForm').dataset.pending;
        openInvitationByCode(document.getElementById('codeInput').value);
      }
      document.getElementById('codeInput').addEventListener('input', () => {
        document.getElementById('codeError').classList.add('hidden');
      });
      document.getElementById('backToGateBtn').addEventListener('click', () => {
        if (countdownTimer) clearInterval(countdownTimer);
        document.getElementById('cardView').classList.add('hidden');
        document.getElementById('gateView').classList.remove('hidden');
        document.getElementById('codeInput').focus();
      });

      document.getElementById('rsvpYesBtn').addEventListener('click', () => {
        if (!currentGuest) return;
        currentGuest.rsvp = 'yes';
        const idx = guests.findIndex(g => g.code === currentGuest.code);
        if (idx >= 0) guests[idx].rsvp = 'yes';
        rsvpMap[currentGuest.code] = 'yes'; saveStorage(STORAGE_KEY_RSVP, rsvpMap);
        sendRsvpToBackend('yes');
        saveStorage(STORAGE_KEY_GUESTS, guests);
        updateRsvpUI('yes'); firePastelConfetti(); showToast('Cảm ơn bạn đã xác nhận tham dự!');
      });

      document.getElementById('rsvpNoBtn').addEventListener('click', () => {
        if (!currentGuest) return;
        currentGuest.rsvp = 'no';
        const idx = guests.findIndex(g => g.code === currentGuest.code);
        if (idx >= 0) guests[idx].rsvp = 'no';
        rsvpMap[currentGuest.code] = 'no'; saveStorage(STORAGE_KEY_RSVP, rsvpMap);
        sendRsvpToBackend('no');
        saveStorage(STORAGE_KEY_GUESTS, guests);
        updateRsvpUI('no'); showToast('Đã ghi nhận phản hồi của bạn!');
      });

      document.getElementById('rsvpRefreshBtn').addEventListener('click', refreshRsvp);
      document.getElementById('rsvpExportBtn').addEventListener('click', () => {
        const rows = rsvpLatest();
        const body = rows.map(r => [r.code, r.name, r.status === 'yes' ? 'Sẽ đến' : 'Không đến được', r.time, r.ts || ''].map(v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`).join(',')).join('\n');
        saveBlob(new Blob(['\uFEFFcode,ten,phan_hoi,gio_hen,thoi_diem\n' + body], { type: 'text/csv;charset=utf-8' }), 'phan_hoi_tham_du.csv', 'Đã lưu file phản hồi!');
      });
      document.getElementById('adminKeyBtn').addEventListener('click', () => tryUnlock(document.getElementById('adminKeyInput').value.trim(), false));
      document.getElementById('adminKeyInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); tryUnlock(e.target.value.trim(), false); } });
      document.getElementById('changePwForm').addEventListener('submit', async e => {
        e.preventDefault();
        const errEl = document.getElementById('changePwErr');
        const fail = t => { errEl.textContent = t; errEl.classList.remove('hidden'); };
        const next = document.getElementById('newPwInput').value.trim();
        if (next.length < 8) return fail('Mật khẩu mới cần ít nhất 8 ký tự.');
        if (next !== document.getElementById('newPwConfirm').value.trim()) return fail('Hai lần nhập mật khẩu mới chưa giống nhau.');
        errEl.classList.add('hidden');
        const btn = document.getElementById('changePwBtn'); btn.disabled = true;
        let res = null;
        try { res = await changeAdminPassword({ data: { key: adminKey, newKey: next } }); } catch (err) {}
        btn.disabled = false;
        if (!(res && res.ok)) return fail('Chưa đổi được mật khẩu, bạn thử lại nhé.');
        adminKey = next; try { sessionStorage.setItem('tamnha_admin_key', next); } catch (err) {}
        e.target.reset();
        showToast('Đã đổi mật khẩu quản trị!');
      });
      document.getElementById('adminKeyCancel').addEventListener('click', () => document.getElementById('adminKeyModal').classList.add('hidden'));
      document.getElementById('addCalendarBtn').addEventListener('click', () => { if (currentGuest) downloadICS(currentGuest); });
      document.getElementById('printCardBtn').addEventListener('click', () => window.print());

      function roundRectPath(ctx, x, y, w, h, r) {
        const rad = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.arcTo(x + w, y, x + w, y + h, rad);
        ctx.arcTo(x + w, y + h, x, y + h, rad);
        ctx.arcTo(x, y + h, x, y, rad);
        ctx.arcTo(x, y, x + w, y, rad);
        ctx.closePath();
      }

      function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 10) {
        const words = String(text || '').split(/\s+/).filter(Boolean);
        let line = '';
        let lineCount = 0;
        for (let i = 0; i < words.length; i++) {
          const testLine = line ? `${line} ${words[i]}` : words[i];
          if (ctx.measureText(testLine).width > maxWidth && line) {
            ctx.fillText(line, x, y + lineCount * lineHeight);
            lineCount++;
            if (lineCount >= maxLines) return y + lineCount * lineHeight;
            line = words[i];
          } else {
            line = testLine;
          }
        }
        if (line && lineCount < maxLines) {
          ctx.fillText(line, x, y + lineCount * lineHeight);
          lineCount++;
        }
        return y + lineCount * lineHeight;
      }

      function loadImageSafe(src) {
        return new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = src;
        });
      }

      function drawCoverImage(ctx, img, x, y, w, h) {
        const ir = img.width / img.height;
        const r = w / h;
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (ir > r) {
          sw = img.height * r;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / r;
          sy = (img.height - sh) / 2;
        }
        ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
      }

      async function downloadInvitationPNG() {
        if (!currentGuest) return;
        const btn = document.getElementById('downloadCardBtn');
        const originalHtml = btn.innerHTML;
        btn.disabled = true;
        btn.classList.add('opacity-70');
        btn.innerHTML = '<span>Đang tạo ảnh...</span>';

        try {
          if (document.fonts && document.fonts.ready) {
            await Promise.all(['400 20px "Be Vietnam Pro"','600 20px "Be Vietnam Pro"','italic 400 20px "Newsreader"','500 20px "Newsreader"','italic 600 29px "Playfair Display"'].map(function (f) { return document.fonts.load(f, 'Ạăâêôơư'); })).catch(function () {});
            await document.fonts.ready;
          }

          const W = 1200;
          const EXTRA = 210;
          const H = 1480 + EXTRA;
          const canvas = document.createElement('canvas');
          canvas.width = W;
          canvas.height = H;
          const ctx = canvas.getContext('2d');

          // 1. Deep olive linen background
          ctx.fillStyle = '#465336';
          ctx.fillRect(0, 0, W, H);
          const bgGrad = ctx.createRadialGradient(240, 220, 40, 600, 740, 980);
          bgGrad.addColorStop(0, 'rgba(145, 173, 108, 0.34)');
          bgGrad.addColorStop(0.55, 'rgba(70, 83, 54, 0)');
          bgGrad.addColorStop(1, 'rgba(28, 36, 18, 0.35)');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, W, H);

          // Subtle woven linen lines
          ctx.strokeStyle = 'rgba(255,255,255,0.03)';
          ctx.lineWidth = 1;
          for (let y = 0; y < H; y += 6) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
          }

          // Top header badge
          ctx.fillStyle = 'rgba(248, 249, 215, 0.92)';
          ctx.font = '600 18px "Be Vietnam Pro", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('LỄ TỐT NGHIỆP  •  27 / 12 / 2026', W / 2, 62);

          // 2. SPREAD 1: Dark Album + Spiral Notebook
          const s1X = 72, s1Y = 98, s1W = W - 144, s1H = 740;
          const leftW = Math.round(s1W * 0.42);
          const rightX = s1X + leftW;
          const rightW = s1W - leftW;

          // Card shadow
          ctx.save();
          ctx.shadowColor = 'rgba(14, 20, 8, 0.48)';
          ctx.shadowBlur = 38;
          ctx.shadowOffsetY = 18;
          roundRectPath(ctx, s1X, s1Y, s1W, s1H, 28);
          ctx.fillStyle = '#FCFBF5';
          ctx.fill();
          ctx.restore();

          // Clip to rounded container
          ctx.save();
          roundRectPath(ctx, s1X, s1Y, s1W, s1H, 28);
          ctx.clip();

          // Left dark olive page
          const darkGrad = ctx.createLinearGradient(s1X, s1Y, s1X + leftW, s1Y + s1H);
          darkGrad.addColorStop(0, '#343A2E');
          darkGrad.addColorStop(1, '#242920');
          ctx.fillStyle = darkGrad;
          ctx.fillRect(s1X, s1Y, leftW, s1H);

          // Right ruled notebook page
          ctx.fillStyle = '#FCFBF5';
          ctx.fillRect(rightX, s1Y, rightW, s1H);
          ctx.strokeStyle = 'rgba(145, 173, 108, 0.22)';
          ctx.lineWidth = 1;
          for (let ly = s1Y + 46; ly < s1Y + s1H; ly += 40) {
            ctx.beginPath(); ctx.moveTo(rightX, ly); ctx.lineTo(s1X + s1W, ly); ctx.stroke();
          }
          ctx.restore();

          // Left panel top labels
          ctx.textAlign = 'left';
          ctx.fillStyle = 'rgba(225, 244, 146, 0.88)';
          ctx.font = '600 15px "Be Vietnam Pro", sans-serif';
          ctx.fillText('NIÊN KHÓA 2026', s1X + 36, s1Y + 48);

          ctx.textAlign = 'right';
          ctx.fillStyle = '#F9E280';
          ctx.font = '600 15px monospace';
          ctx.fillText(`MÃ: ${currentGuest.code}`, s1X + leftW - 36, s1Y + 48);

          // Polaroid frame on left panel
          const pW = 296, pH = 420;
          const pX = s1X + (leftW - pW) / 2;
          const pY = s1Y + 122;
          // Hàng chữ trên: giới thiệu, nơi diễn ra, giờ hẹn
          const locParts = String(eventData.location || '').split('•').map(function (t) { return t.trim(); });
          ctx.save();
          ctx.fillStyle = 'rgba(248, 249, 215, 0.86)';
          ctx.font = '500 13px "Newsreader", serif';
          ctx.textAlign = 'left';
          ctx.fillText('THIỆP MỜI', s1X + 36, s1Y + 80);
          ctx.textAlign = 'center';
          ctx.font = 'italic 400 15px "Newsreader", serif';
          ctx.fillText(locParts[0] || '', s1X + leftW / 2, s1Y + 80);
          ctx.textAlign = 'right';
          ctx.font = '500 14px "Newsreader", serif';
          ctx.fillText(currentGuest.time || '', s1X + leftW - 36, s1Y + 80);
          // Chữ dọc hai bên
          ctx.fillStyle = 'rgba(248, 249, 215, 0.7)';
          ctx.font = 'italic 400 14px "Newsreader", serif';
          ctx.textAlign = 'center';
          ctx.save();
          ctx.translate(pX - 42, pY + pH / 2 + 10);
          ctx.rotate(-Math.PI / 2);
          ctx.fillText(locParts[1] || '', 0, 0);
          ctx.restore();
          ctx.save();
          ctx.translate(pX + pW + 42, pY + pH / 2 + 10);
          ctx.rotate(Math.PI / 2);
          ctx.fillText(eventData.dateDisplay || '', 0, 0);
          ctx.restore();
          ctx.restore();
          // Chồng giấy phía sau (theo mẫu)
          [[0.075, 11, 13, '#D6CEB3'], [-0.055, -9, 10, '#DCD5BD'], [0.035, 6, 5, '#E7E2CF']].forEach(function (L) {
            ctx.save();
            ctx.translate(pX + pW / 2 + L[1], pY + pH / 2 + L[2]);
            ctx.rotate(L[0]);
            ctx.shadowColor = 'rgba(0,0,0,0.38)';
            ctx.shadowBlur = 14;
            ctx.shadowOffsetY = 6;
            ctx.fillStyle = L[3];
            ctx.fillRect(-pW / 2, -pH / 2, pW, pH);
            ctx.restore();
          });
          ctx.save();
          ctx.translate(pX + pW / 2, pY + pH / 2);
          ctx.rotate(-0.03);
          ctx.shadowColor = 'rgba(0,0,0,0.42)';
          ctx.shadowBlur = 24;
          ctx.shadowOffsetY = 12;
          ctx.fillStyle = '#F6F3EA';
          ctx.fillRect(-pW / 2, -pH / 2, pW, pH);
          ctx.restore();

          // Draw photo inside polaroid
          const photoSrc = eventData.photoDataUrl || DEFAULT_BOUQUET_IMG;
          const photoImg = await loadImageSafe(photoSrc);
          ctx.save();
          ctx.translate(pX + pW / 2, pY + pH / 2);
          ctx.rotate(-0.03);
          ctx.fillStyle = '#F8F9D7';
          ctx.fillRect(-pW / 2 + 16, -pH / 2 + 16, pW - 32, pH - 86);
          if (photoImg) {
            ctx.beginPath();
            ctx.rect(-pW / 2 + 16, -pH / 2 + 16, pW - 32, pH - 86);
            ctx.clip();
            drawCoverImage(ctx, photoImg, -pW / 2 + 16, -pH / 2 + 16, pW - 32, pH - 86);
          }
          ctx.restore();

          // Polaroid script caption
          ctx.save();
          ctx.translate(pX + pW / 2, pY + pH / 2);
          ctx.rotate(-0.03);
          ctx.textAlign = 'center';
          ctx.fillStyle = '#1F2618';
          ctx.font = 'italic 600 29px "Playfair Display", serif';
          ctx.fillText(eventData.graduateName, 0, pH / 2 - 38);
          ctx.fillStyle = '#6B7560';
          ctx.font = 'italic 400 15px "Newsreader", serif';
          ctx.fillText('Ngày tốt nghiệp', 0, pH / 2 - 14);
          // Kẹp giấy vàng
          const cx = pW / 2 - 42, cy = -pH / 2 - 24;
          ctx.strokeStyle = '#B8923F';
          ctx.lineWidth = 3.4;
          ctx.lineCap = 'round';
          ctx.shadowColor = 'rgba(0,0,0,0.35)';
          ctx.shadowBlur = 4;
          ctx.shadowOffsetY = 2;
          ctx.beginPath();
          ctx.moveTo(cx + 4, cy + 44);
          ctx.lineTo(cx + 4, cy + 14);
          ctx.arc(cx, cy + 14, 4, 0, Math.PI, true);
          ctx.lineTo(cx - 4, cy + 52);
          ctx.arc(cx + 3, cy + 52, 7, Math.PI, 0, true);
          ctx.lineTo(cx + 10, cy + 8);
          ctx.arc(cx, cy + 8, 10, 0, Math.PI, true);
          ctx.lineTo(cx - 10, cy + 56);
          ctx.stroke();
          ctx.restore();

          // Dòng chân trang dưới chồng giấy
          ctx.save();
          ctx.strokeStyle = 'rgba(248, 249, 215, 0.35)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(pX, s1Y + s1H - 62);
          ctx.lineTo(pX + pW, s1Y + s1H - 62);
          ctx.stroke();
          ctx.fillStyle = 'rgba(248, 249, 215, 0.82)';
          ctx.font = '400 16px "Newsreader", serif';
          ctx.textAlign = 'left';
          ctx.fillText('Lễ tốt nghiệp', pX, s1Y + s1H - 36);
          ctx.textAlign = 'right';
          ctx.fillText('27.12.2026', pX + pW, s1Y + s1H - 36);
          ctx.restore();

          // Metallic spiral rings along spine
          const ringCount = 9;
          for (let i = 0; i < ringCount; i++) {
            const ry = s1Y + 72 + i * ((s1H - 144) / (ringCount - 1));
            const rGrad = ctx.createLinearGradient(rightX - 18, ry, rightX + 18, ry);
            rGrad.addColorStop(0, '#393D35');
            rGrad.addColorStop(0.32, '#B8BEB0');
            rGrad.addColorStop(0.52, '#F2F4EE');
            rGrad.addColorStop(0.78, '#7D8475');
            rGrad.addColorStop(1, '#2E322B');
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,0.4)';
            ctx.shadowBlur = 4;
            ctx.shadowOffsetY = 2;
            roundRectPath(ctx, rightX - 18, ry - 6, 36, 12, 6);
            ctx.fillStyle = rGrad;
            ctx.fill();
            ctx.restore();
          }

          // Right panel text content
          const rx = rightX + 54;
          const rw = rightW - 96;
          ctx.textAlign = 'left';
          ctx.fillStyle = '#5A723D';
          ctx.font = 'italic 28px "Newsreader", serif';
          ctx.fillText('thông tin', rx, s1Y + 86);
          ctx.fillStyle = '#1F2618';
          ctx.font = '700 44px "Newsreader", serif';
          ctx.fillText('buổi hẹn tốt nghiệp', rx, s1Y + 134);

          let curY = s1Y + 214;
          // Thân mời
          ctx.fillStyle = '#4A573C';
          ctx.font = '600 20px "Be Vietnam Pro", sans-serif';
          ctx.fillText('Thân mời:', rx, curY);
          const lbl1W = ctx.measureText('Thân mời: ').width;
          ctx.font = '700 32px "Newsreader", serif';
          const guestNameW = Math.min(rw - lbl1W - 10, ctx.measureText(currentGuest.name).width);
          ctx.fillStyle = 'rgba(249, 226, 128, 0.84)';
          ctx.fillRect(rx + lbl1W + 2, curY - 18, guestNameW + 14, 26);
          ctx.fillStyle = '#3E4B2F';
          wrapCanvasText(ctx, currentGuest.name, rx + lbl1W + 8, curY, rw - lbl1W - 8, 38, 2);
          curY += 76;

          // Ngày diễn ra
          ctx.fillStyle = '#4A573C';
          ctx.font = '600 20px "Be Vietnam Pro", sans-serif';
          ctx.fillText('Ngày diễn ra:', rx, curY);
          const lbl3W = ctx.measureText('Ngày diễn ra: ').width;
          ctx.fillStyle = '#1F2618';
          ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
          ctx.fillText(eventData.dateDisplay, rx + lbl3W + 8, curY);
          curY += 70;

          // Giờ hẹn gặp riêng
          ctx.fillStyle = '#4A573C';
          ctx.font = '600 20px "Be Vietnam Pro", sans-serif';
          ctx.fillText('Giờ hẹn riêng:', rx, curY);
          const lbl4W = ctx.measureText('Giờ hẹn riêng: ').width;
          const timeText = currentGuest.time || 'Trong ngày 27/12';
          ctx.font = '700 26px "Be Vietnam Pro", sans-serif';
          const timeW = ctx.measureText(timeText).width;
          ctx.fillStyle = 'rgba(225, 244, 146, 0.9)';
          ctx.fillRect(rx + lbl4W + 2, curY - 18, Math.min(rw - lbl4W, timeW + 16), 28);
          ctx.fillStyle = '#3E4B2F';
          ctx.fillText(timeText, rx + lbl4W + 10, curY);
          curY += 74;

          // Địa điểm
          ctx.fillStyle = '#4A573C';
          ctx.font = '600 20px "Be Vietnam Pro", sans-serif';
          ctx.fillText('Địa điểm:', rx, curY);
          curY += 36;
          ctx.fillStyle = '#1F2618';
          ctx.font = '600 21px "Be Vietnam Pro", sans-serif';
          curY = wrapCanvasText(ctx, eventData.location, rx, curY, rw, 30, 2);
          if (eventData.address) {
            ctx.fillStyle = '#4A573C';
            ctx.font = 'italic 18px "Be Vietnam Pro", sans-serif';
            wrapCanvasText(ctx, eventData.address, rx, curY + 8, rw, 26, 2);
          }

          // Bottom palette dots inside notebook
          const dotY = s1Y + s1H - 44;
          const dotColors = ['#F9E280', '#E1F492', '#F8F9D7', '#91AD6C'];
          dotColors.forEach((c, idx) => {
            ctx.beginPath();
            ctx.arc(rx + 8 + idx * 24, dotY, 7, 0, Math.PI * 2);
            ctx.fillStyle = c;
            ctx.fill();
            ctx.strokeStyle = 'rgba(43,51,34,0.16)';
            ctx.lineWidth = 1;
            ctx.stroke();
          });

          // 3. SPREAD 2: Vintage Postcard
          const s2X = 72, s2Y = 890, s2W = W - 144, s2H = 472 + EXTRA;
          ctx.save();
          ctx.shadowColor = 'rgba(14, 20, 8, 0.45)';
          ctx.shadowBlur = 34;
          ctx.shadowOffsetY = 16;
          roundRectPath(ctx, s2X, s2Y, s2W, s2H, 14);
          ctx.fillStyle = '#FFFDF8';
          ctx.fill();
          ctx.lineWidth = 10;
          ctx.strokeStyle = '#91AD6C';
          ctx.stroke();
          ctx.restore();

          // Vertical divider inside postcard
          const midX = s2X + s2W / 2;
          ctx.strokeStyle = 'rgba(145, 173, 108, 0.45)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(midX, s2Y + 46);
          ctx.lineTo(midX, s2Y + s2H - 46);
          ctx.stroke();

          // Left postcard column
          const plX = s2X + 52;
          const plW = s2W / 2 - 84;
          ctx.textAlign = 'left';
          ctx.fillStyle = '#5A723D';
          ctx.font = '600 15px "Be Vietnam Pro", sans-serif';
          ctx.fillText('BƯU THIẾP GỬI RIÊNG', plX, s2Y + 72);

          ctx.fillStyle = '#1F2618';
          ctx.font = 'italic 600 34px "Playfair Display", serif';
          ctx.fillText(`Thân gửi, ${currentGuest.name}`, plX, s2Y + 132, plW);

          let my = s2Y + 188;
          String(eventData.message || '').split(/\n\s*\n/).forEach(function (par) {
            par = par.trim(); if (!par) return;
            const small = par.charAt(0) === '(';
            ctx.fillStyle = small ? '#4A573C' : '#333D29';
            ctx.font = small ? 'italic 400 19px "Newsreader", serif' : '500 23px "Newsreader", serif';
            my = wrapCanvasText(ctx, par, plX, my, plW, small ? 27 : 33, 12) + 12;
          });

          ctx.fillStyle = '#4A573C';
          ctx.font = '500 14px "Be Vietnam Pro", sans-serif';
          ctx.fillText('27 . 12 . 2026  —  HẸN GẶP BẠN NHÉ', plX, s2Y + s2H - 48);

          // Right postcard column
          const prX = midX + 42;
          const prW = s2W / 2 - 92;
          if (currentGuest.note && currentGuest.note.trim()) {
            ctx.fillStyle = '#5A723D';
            ctx.font = '700 14px "Be Vietnam Pro", sans-serif';
            ctx.fillText('LỜI NHẮN RIÊNG CHO BẠN', prX, s2Y + 72);

            roundRectPath(ctx, prX, s2Y + 94, prW, 200, 14);
            ctx.fillStyle = 'rgba(248, 249, 215, 0.85)';
            ctx.fill();
            ctx.lineWidth = 1.2;
            ctx.strokeStyle = 'rgba(145, 173, 108, 0.38)';
            ctx.stroke();

            ctx.fillStyle = '#1F2618';
            ctx.font = 'italic 24px "Newsreader", serif';
            wrapCanvasText(ctx, `“${currentGuest.note.trim()}”`, prX + 24, s2Y + 140, prW - 48, 34, 4);
          }

          // Sign-off signature
          ctx.textAlign = 'right';
          ctx.fillStyle = '#4A573C';
          ctx.font = '400 18px "Newsreader", serif';
          ctx.fillText('Thân mến,', s2X + s2W - 52, s2Y + s2H - 96);
          ctx.fillStyle = '#3E4B2F';
          ctx.font = 'italic 600 36px "Playfair Display", serif';
          ctx.fillText(eventData.graduateName, s2X + s2W - 52, s2Y + s2H - 50);

          // Poster footer + optional contact line
          const contactParts = [];
          if (eventData.hostPhone && eventData.hostPhone.trim()) {
            contactParts.push(`Chủ lễ (${eventData.graduateName}): ${eventData.hostPhone.trim()}`);
          }
          if (eventData.supportPhone && eventData.supportPhone.trim()) {
            const sName = (eventData.supportName && eventData.supportName.trim()) || 'Hỗ trợ';
            contactParts.push(`${sName}: ${eventData.supportPhone.trim()}`);
          }
          ctx.textAlign = 'center';
          if (contactParts.length > 0) {
            ctx.fillStyle = '#F9E280';
            ctx.font = '600 16px "Be Vietnam Pro", sans-serif';
            ctx.fillText(`Liên hệ: ${contactParts.join('  •  ')}`, W / 2, H - 78);
          }
          ctx.fillStyle = 'rgba(248, 249, 215, 0.94)';
          ctx.font = '500 16px "Be Vietnam Pro", sans-serif';
          ctx.fillText(`Thiệp mời tốt nghiệp  •  ${eventData.graduateName}  •  27/12/2026`, W / 2, H - 46);

          // Trigger clean download
          const fileName = `ThiepTotNghiep_DangTamNha_${currentGuest.code}.png`;
          if (canvas.toBlob) {
            canvas.toBlob((blob) => {
              if (!blob) {
                showToast('Không tạo được file ảnh, bạn thử chụp màn hình nhé!', 'error');
                return;
              }
              saveBlob(blob, fileName, 'Đã lưu ảnh thiệp về máy!');
            }, 'image/png');
          } else {
            showToast('Trình duyệt chưa hỗ trợ lưu ảnh, bạn chụp màn hình giúp nhé!', 'error');
          }
        } catch (err) {
          showToast('Có lỗi khi tạo ảnh. Bạn có thể bấm In / Lưu PDF để lưu thiệp!', 'error');
        } finally {
          btn.disabled = false;
          btn.classList.remove('opacity-70');
          btn.innerHTML = originalHtml;
          refreshIcons();
        }
      }

      document.getElementById('downloadCardBtn').addEventListener('click', downloadInvitationPNG);


      document.getElementById('openAdminBtn').addEventListener('click', openAdminModal);
      document.getElementById('adminLogoutBtn').addEventListener('click', logoutAdmin);
      document.getElementById('closeAdminBtn').addEventListener('click', closeAdminModal);
      document.getElementById('adminModal').addEventListener('click', e => { if (e.target.id === 'adminModal') closeAdminModal(); });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !document.getElementById('adminModal').classList.contains('hidden')) {
          closeAdminModal();
        }
      });

      document.querySelectorAll('.admin-tab').forEach(btn => {
        btn.addEventListener('click', () => setAdminTab(btn.getAttribute('data-admin-tab')));
      });
      document.getElementById('adminSearch').addEventListener('input', renderAdminTable);
      document.getElementById('cancelEditBtn').addEventListener('click', resetGuestForm);

      document.getElementById('guestForm').addEventListener('submit', e => {
        e.preventDefault();
        const code = normalizeCode(document.getElementById('fCode').value);
        const name = document.getElementById('fName').value.trim();
        const time = document.getElementById('fTime').value.trim();
        const note = document.getElementById('fNote').value.trim();
        if (!code || !name || !time) return;

        if (editingCode) {
          const conflictIdx = guests.findIndex(g => normalizeCode(g.code) === code && g.code !== editingCode);
          if (conflictIdx >= 0) {
            showToast(`Mã "${code}" đã tồn tại ở một khách mời khác!`, 'error');
            return;
          }
          const idx = guests.findIndex(g => g.code === editingCode);
          if (idx >= 0) {
            guests[idx] = { ...guests[idx], code, name, time, note };
            if (currentGuest && currentGuest.code === editingCode) { currentGuest = guests[idx]; renderInvitationCard(currentGuest); }
          }
          showToast(`Đã cập nhật khách mời ${code}!`);
        } else {
          const dupIdx = guests.findIndex(g => normalizeCode(g.code) === code);
          if (dupIdx >= 0) { guests[dupIdx] = { ...guests[dupIdx], code, name, time, note }; showToast(`Đã ghi đè thông tin cho mã ${code}!`); }
          else { guests.push({ code, name, time, note, rsvp: null }); showToast(`Đã thêm khách mời ${name} (${code})!`); }
        }
        saveGuestsEverywhere(); resetGuestForm(); renderAdminTable(); renderDemoCodes();
      });

      document.getElementById('csvFileInput').addEventListener('change', async e => {
        const file = e.target.files && e.target.files[0]; if (!file) return;
        e.target.value = '';
        try {
          let rows;
          if (/\.xlsx$/i.test(file.name)) {
            const { readSheet } = await import('read-excel-file/universal-single-thread');
            rows = await readSheet(file);
          } else if (/\.zip$/i.test(file.name)) {
            // Google Sheet tải về dạng "Trang web (.html)" là một tệp nén chứa trang tính.
            const { unzipSync, strFromU8 } = await import('fflate');
            const files = unzipSync(new Uint8Array(await file.arrayBuffer()));
            const page = Object.keys(files).sort().find(n => /\.html?$/i.test(n));
            if (!page) throw new Error('no sheet');
            rows = htmlToRows(strFromU8(files[page]));
          } else if (/\.html?$/i.test(file.name)) rows = htmlToRows(await file.text());
          else rows = textToRows(await file.text());
          await importGuestItems(rowsToGuests(rows), file.name, true);
        } catch (err) {
          showToast('Không đọc được file này. Bạn tải Google Sheet về dạng .xlsx, .csv hoặc trang web (.zip) rồi thử lại nhé!', 'error');
        }
      });

      function bindPhoto(inputId, removeId, key, maxDim, okMsg, resetMsg) {
        document.getElementById(inputId).addEventListener('change', e => {
          const file = e.target.files && e.target.files[0]; if (!file) return;
          const reader = new FileReader();
          reader.onload = ev => {
            const img = new Image();
            img.onload = () => {
              let w = img.width, h = img.height;
              if (w > maxDim || h > maxDim) {
                const ratio = Math.min(maxDim / w, maxDim / h);
                w = Math.round(w * ratio); h = Math.round(h * ratio);
              }
              const c = document.createElement('canvas');
              c.width = w; c.height = h;
              c.getContext('2d').drawImage(img, 0, 0, w, h);
              eventData[key] = c.toDataURL('image/jpeg', 0.82);
              saveStorage(STORAGE_KEY_EVENT, eventData);
              applyImages();
              showToast(okMsg);
            };
            img.onerror = () => showToast('File ảnh không hợp lệ.', 'error');
            img.src = ev.target.result;
          };
          reader.readAsDataURL(file); e.target.value = '';
        });
        document.getElementById(removeId).addEventListener('click', () => {
          eventData[key] = ''; saveStorage(STORAGE_KEY_EVENT, eventData); applyImages(); showToast(resetMsg);
        });
      }
      bindPhoto('photoFileInput', 'removePhotoBtn', 'photoDataUrl', 900, 'Đã cập nhật ảnh Polaroid!', 'Đã chuyển về ảnh hoa mặc định.');
      bindPhoto('envFileInput', 'removeEnvBtn', 'photoEnvDataUrl', 1200, 'Đã cập nhật ảnh phong bì!', 'Đã chuyển về ảnh phong bì mặc định.');

      document.getElementById('downloadSampleCsvBtn').addEventListener('click', () => { exportCSV([{ code: 'VIDU1', name: 'Nguyễn Văn A', time: '10:30 – 12:00', note: 'Lời nhắn riêng cho A' }, { code: 'VIDU2', name: 'Trần Thị B', time: '11:30 – 13:00', note: '' }], 'mau_danh_sach_khach_moi_27_12.csv'); showToast('Đã tải file mẫu CSV!'); });
      document.getElementById('importMergeBtn').addEventListener('click', () => applyBulkImport('merge'));
      document.getElementById('importReplaceBtn').addEventListener('click', () => applyBulkImport('replace'));
      document.getElementById('exportCsvBtn').addEventListener('click', () => { exportCSV(guests, 'danh_sach_khach_moi_dang_tam_nha.csv'); showToast('Đã xuất file CSV!'); });
      document.getElementById('copyJsonBtn').addEventListener('click', () => copyText(JSON.stringify(guests, null, 2), 'Đã copy mã JSON danh sách khách!'));
      let resetConfirmTimer = null;
      let resetArmed = false;
      document.getElementById('resetDefaultBtn').addEventListener('click', () => {
        const btn = document.getElementById('resetDefaultBtn');
        if (!resetArmed) {
          resetArmed = true;
          const orig = btn.innerHTML;
          btn.dataset.origHtml = orig;
          btn.innerHTML = '<span>Bấm lại để xác nhận khôi phục</span>';
          btn.classList.add('ring-2', 'ring-rose-400');
          showToast('Bấm lại lần nữa để xác nhận khôi phục dữ liệu mẫu.', 'error');
          resetConfirmTimer = setTimeout(() => {
            resetArmed = false;
            btn.innerHTML = btn.dataset.origHtml || orig;
            btn.classList.remove('ring-2', 'ring-rose-400');
          }, 4000);
          return;
        }
        clearTimeout(resetConfirmTimer);
        resetArmed = false;
        btn.innerHTML = btn.dataset.origHtml || btn.innerHTML;
        btn.classList.remove('ring-2', 'ring-rose-400');
        guests = DEFAULT_GUESTS.map(g => ({ ...g })); eventData = { ...DEFAULT_EVENT };
        saveGuestsEverywhere(); saveStorage(STORAGE_KEY_EVENT, eventData);
        renderAdminTable(); renderDemoCodes(); fillEventForm(); applyImages(); renderContacts();
        if (currentGuest) {
          currentGuest = guests[0] || null;
          if (!currentGuest) {
            document.getElementById('cardView').classList.add('hidden');
            document.getElementById('gateView').classList.remove('hidden');
          } else {
            renderInvitationCard(currentGuest);
          }
        }
        showToast('Đã khôi phục dữ liệu mẫu!');
      });

      document.getElementById('eventForm').addEventListener('submit', e => {
        e.preventDefault();
        eventData.graduateName = document.getElementById('eGradName').value.trim() || DEFAULT_EVENT.graduateName;
        eventData.dateDisplay = document.getElementById('eDateText').value.trim() || DEFAULT_EVENT.dateDisplay;
        eventData.location = document.getElementById('eLocation').value.trim() || DEFAULT_EVENT.location;
        eventData.address = document.getElementById('eAddress').value.trim();
        eventData.message = document.getElementById('eMessage').value.trim() || DEFAULT_EVENT.message;
        eventData.hostPhone = document.getElementById('eHostPhone').value.trim();
        eventData.supportName = document.getElementById('eSupportName').value.trim();
        eventData.supportPhone = document.getElementById('eSupportPhone').value.trim();
        saveStorage(STORAGE_KEY_EVENT, eventData);
        renderContacts();
        if (currentGuest) renderInvitationCard(currentGuest);
        showToast('Đã lưu thông tin lễ tốt nghiệp!');
      });

      let wantAdmin = false;
      const params = new URLSearchParams(window.location.search);
      const hm = (location.hash || '').match(/^#ma-([A-Za-z0-9]+)$/); const urlCode = params.get('code') || (hm ? hm[1] : '');
      if (urlCode) { document.getElementById('codeInput').value = urlCode.toUpperCase(); openInvitationByCode(urlCode); }
      else if (params.get('admin') === '1' || location.hash === '#quan-tri') wantAdmin = true;
      setTimeout(() => {
        if (isOwner) return;
        if (adminKey && backendOn()) tryUnlock(adminKey, !wantAdmin).then(ok => { if (!ok && wantAdmin) document.getElementById('adminKeyModal').classList.remove('hidden'); });
        else if (wantAdmin) document.getElementById('adminKeyModal').classList.remove('hidden');
      }, 900);
    })();

(function () {
  var calm = false; /* luôn chạy hiệu ứng, kể cả khi máy bật giảm chuyển động */
  // Cánh hoa rơi nhẹ
  if (!calm) {
    var layer = document.createElement('div'); layer.id = 'petalLayer'; layer.setAttribute('aria-hidden', 'true');
    var cols = ['#F9E280', '#E1F492', '#F8F9D7', '#91AD6C'];
    for (var i = 0; i < 24; i++) {
      var p = document.createElement('i');
      p.style.setProperty('--x', (Math.random() * 100).toFixed(1) + 'vw');
      p.style.setProperty('--s', (4 + Math.random() * 6).toFixed(0) + 'px');
      p.style.setProperty('--c', cols[i % cols.length]);
      p.style.setProperty('--t', (9 + Math.random() * 9).toFixed(1) + 's');
      p.style.setProperty('--w', (-Math.random() * 18).toFixed(1) + 's');
      p.style.setProperty('--dx', (-60 + Math.random() * 120).toFixed(0) + 'px');
      layer.appendChild(p);
    }
    document.body.appendChild(layer);
  }
  // Hiện dần khi cuộn tới
  if (!('IntersectionObserver' in window) || calm) return;
  document.documentElement.classList.add('reveal-ready');
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  var sel = '#gateCard, #cardView > *, #contactCardsGrid > *, #adminModal .admin-tab';
  function scan() {
    document.querySelectorAll(sel).forEach(function (el, n) {
      if (el.__rv) return; el.__rv = 1;
      el.classList.add('reveal'); el.style.setProperty('--d', ((n % 4) * 90) + 'ms'); io.observe(el);
    });
  }
  scan();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  setTimeout(function () { document.querySelectorAll('.reveal:not(.in)').forEach(function (el) { el.classList.add('in'); }); }, 6000);
})();

document.querySelectorAll('table').forEach(function (t) {
  if (t.parentElement && !t.parentElement.classList.contains('table-scroll')) {
    var w = document.createElement('div'); w.className = 'table-scroll';
    t.parentElement.insertBefore(w, t); w.appendChild(t);
  }
});
}
