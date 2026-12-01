(function () {
    var root = document.documentElement;
    var get = function (k) {
        try {
            return localStorage.getItem(k);
        } catch (e) {
            return null;
        }
    };
    var set = function (k, v) {
        try {
            localStorage.setItem(k, v);
        } catch (e) {}
    };

    /* phosphor + CRT knobs */
    var phBtns = document.querySelectorAll("[data-ph]");
    function setPh(p) {
        if (p === "green") root.removeAttribute("data-phosphor");
        else root.setAttribute("data-phosphor", p);
        phBtns.forEach(function (b) {
            b.setAttribute("aria-pressed", String(b.dataset.ph === p));
        });
        set("nugil-ph", p);
    }
    phBtns.forEach(function (b) {
        b.addEventListener("click", function () {
            setPh(b.dataset.ph);
        });
    });
    var savedPh = get("nugil-ph");
    if (savedPh === "amber" || savedPh === "white") setPh(savedPh);

    var crt = document.getElementById("crt-toggle");
    function setCrt(on) {
        root.classList.toggle("crt-off", !on);
        crt.setAttribute("aria-pressed", String(on));
        set("nugil-crt", on ? "1" : "0");
    }
    crt.addEventListener("click", function () {
        setCrt(root.classList.contains("crt-off"));
    });
    if (get("nugil-crt") === "0") setCrt(false);

    /* copy buttons (contact can be printed many times, so find the value next to the button) */
    function copy(btn) {
        var el = btn.parentNode.querySelector(".v");
        var msg = btn.parentNode.querySelector(".msg");
        var select = function () {
            var r = document.createRange();
            r.selectNodeContents(el);
            var s = getSelection();
            s.removeAllRanges();
            s.addRange(r);
            msg.textContent = "SELECTED. PRESS CTRL+C";
        };
        try {
            navigator.clipboard.writeText(el.textContent.trim()).then(function () {
                msg.textContent = "COPIED OK";
                setTimeout(function () {
                    msg.textContent = "";
                }, 1600);
            }, select);
        } catch (e) {
            select();
        }
    }

    /* game NFO popup */
    var NFO = {
        crumbs: {
            file: "LITTLE_CRUMBS.NFO",
            title: "LITTLE CRUMBS",
            meta: "Gimersia Inspire 2026 · strategy / puzzle · Windows · prototype",
            desc: "You are the Guide Ant, leading a line of ants that follow your path. Click to send them to carry food, build living bridges, break barriers, or fight caterpillars and ladybugs. Every crumb brought home hatches new ants, but ants in a bridge can't carry and eaten ants never return. No timer, no score.",
            role: "Game programmer.",
            url: "https://nugil.itch.io/little-crumbs",
        },
        maduras: {
            file: "THE_MADURAS.NFO",
            title: "THE MADURAS",
            meta: "GameJam+ 26/27 Indonesia · simulation · WebGL · prototype",
            desc: "You run the night shift at a Warung Madura. Talk to customers, check their IDs and phones, then serve or refuse. Money is the only score, and you see what your choices did to the neighborhood between shifts. There are three endings.",
            role: "Game programmer.",
            url: "https://nugil.itch.io/the-maduras",
        },
        uphill: {
            file: "UPHILL_DELIVERY.NFO",
            title: "UPHILL DELIVERY",
            meta: "WPG 3-4 · Platformer · Windows · on-hold",
            desc: "Wobble. Struggle. Deliver.",
            role: "Game Mechanics Programmer.",
            url: "https://nephren8.itch.io/uphill-delivery",
        },
        onpoint: {
            file: "ON_POINT.NFO",
            title: "ON POINT",
            meta: "Garena Game Jam 2026 · simulation · WebGL · prototype",
            desc: "A simulation about aiming with extreme precision. Silly premise, serious controls.",
            role: "Technical Artist.",
            url: "https://nugil.itch.io/on-point",
        },
        djamoe: {
            file: "DJAMOE.NFO",
            title: "D'JAMOE",
            meta: "WPG 2 · Simulation · Windows · prototype",
            desc: "Take orders and make herbal drinks (jamu) for the village.",
            role: "Game Mechanics Programmer.",
            url: "https://aremeich.itch.io/djamoe",
        },
        whac: {
            file: "WHAC_ALIEN.NFO",
            title: "WHAC (A)LIEN",
            meta: "GameJam Internal GT Season 13 · arcade · WebGL · prototype",
            desc: "A casual arcade game: whack the bombs with an inverted mouse and avoid the aliens, all in under a minute. Every hit adds a second, every miss costs two, and it gets harder the longer you last.",
            role: "Game programmer, in a team of two programmers and two artists.",
            url: "https://nugil.itch.io/whac-alien",
        },
        /* ===== NEW GAME POPUP: fill this in ===== */
        newgame: { file: "NEW_GAME.NFO", title: "", meta: "", desc: "", role: "", url: "https://nugil.itch.io/" },
    };
    var overlay = document.getElementById("launch");
    var no = document.getElementById("launch-no");
    var img = document.getElementById("nfo-img");
    var go = document.getElementById("nfo-go");
    var steps = overlay.querySelectorAll("[data-step]");
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var timers = [],
        opener = null;

    function open(card) {
        var d = NFO[card.dataset.id];
        if (!d) return;
        opener = card;
        overlay.querySelectorAll("[data-f]").forEach(function (n) {
            n.textContent = n.dataset.f === "nfo" ? d.file : d[n.dataset.f];
        });
        document.getElementById("nfo-file").textContent = d.file;
        var src = card.querySelector("img");
        img.parentNode.style.display = src ? "" : "none";
        if (src) {
            img.src = src.src;
            img.alt = src.alt;
        }
        go.href = d.url;
        overlay.hidden = false;
        go.focus();
        timers.forEach(clearTimeout);
        timers = [];
        if (reduce) {
            steps.forEach(function (s) {
                s.classList.remove("pending");
            });
            return;
        }
        steps.forEach(function (s) {
            s.classList.add("pending");
        });
        steps.forEach(function (s, i) {
            timers.push(
                setTimeout(
                    function () {
                        s.classList.remove("pending");
                    },
                    160 + i * 120,
                ),
            );
        });
    }
    function close() {
        timers.forEach(clearTimeout);
        timers = [];
        overlay.hidden = true;
        if (opener) opener.focus();
    }
    no.addEventListener("click", close);
    go.addEventListener("click", function () {
        setTimeout(close, 50);
    });
    overlay.addEventListener("click", function (e) {
        if (e.target === overlay) close();
    });

    /* terminal: type a command (or click one from `help`), output comes from <template id="t-NAME"> */
    var scroll = document.getElementById("scroll");
    var out = document.getElementById("out");
    var form = document.getElementById("prompt");
    var input = document.getElementById("cmdline");
    var CMDS = ["help", "whoami", "skills", "games", "experience", "contact", "home", "menu", "clear"];
    var hist = [],
        hi = 0;
    var fine = window.matchMedia && matchMedia("(pointer: fine)").matches; // don't pop the phone keyboard uninvited
    // first visit shows a TUI landing; it goes away on the first command or keystroke
    var landing = document.getElementById("landing");
    landing
        .querySelector(".menu")
        .appendChild(document.querySelector("#t-help").content.querySelector(".help").cloneNode(true));
    var homeRow = landing.querySelector('[data-cmd="home"]').parentNode; // already on the menu, drop `home`
    homeRow.nextElementSibling.remove();
    homeRow.remove();
    var items = landing.querySelectorAll("[data-cmd]");

    // mobile (no monitor frame): no menu, print every section at once like a long scrollback, with the
    // landing's header on top as a banner. Same breakpoint as the frame in style.css; follows resize/rotate.
    var mq = matchMedia("(max-width: 779px)");
    var mobile = false;
    var onMenu = function () {
        return !mobile && landing.isConnected;
    };
    var focusInput = function () {
        (onMenu() ? items[0] : input).focus({ preventScroll: true });
    };
    function home() {
        out.innerHTML = "";
        if (mobile) {
            out.appendChild(landing);
            var h = hist.length;
            ["whoami", "skills", "games", "experience", "contact"].forEach(run);
            hist.length = hi = h; // the auto-printed sections aren't typed history
            scrollTo(0, 0);
        } else {
            out.before(landing);
            scroll.scrollTop = 0;
            landing.scrollIntoView({ block: "nearest" });
            focusInput();
        }
    }
    function setMode() {
        mobile = mq.matches;
        landing.classList.toggle("banner", mobile);
        home();
    }
    function start(cmd) {
        if (!onMenu()) return;
        landing.remove();
        if (cmd) run(cmd);
        if (fine) focusInput();
    }
    landing.addEventListener("click", function (e) {
        var b = e.target.closest("[data-cmd]");
        if (b) start(b.dataset.cmd);
    });

    function run(raw) {
        var c = raw.trim().toLowerCase();
        if (c) hist.push(raw.trim());
        hi = hist.length;
        if (c === "clear") {
            out.innerHTML = "";
            return;
        }
        if (c === "home" || c === "menu") return home();
        var entry = document.createElement("section");
        entry.className = "block";
        var line = document.createElement("div");
        line.className = "cmd";
        line.innerHTML = '<span class="p">nugil@pens:~$</span> ';
        line.appendChild(document.createTextNode(raw));
        entry.appendChild(line);
        var t = CMDS.indexOf(c) > -1 && document.getElementById("t-" + c);
        if (t) entry.appendChild(t.content.cloneNode(true));
        else if (c) {
            var err = document.createElement("p");
            err.textContent = c.split(/\s/)[0] + ": command not found. Type 'help' to see commands.";
            entry.appendChild(err);
        }
        out.appendChild(entry);
        // put the new command at the top of the screen (clamps to bottom for short output).
        // desktop: the tube scrolls itself; mobile: the page scrolls
        if (getComputedStyle(scroll).overflowY === "auto")
            scroll.scrollTop += entry.getBoundingClientRect().top - scroll.getBoundingClientRect().top - 16;
        else entry.scrollIntoView();
    }

    // grey autocomplete preview behind the input: [typed text, invisible][rest of the suggestion]
    var ghost = document.getElementById("ghost");
    function suggest() {
        var v = input.value;
        var m =
            v &&
            CMDS.filter(function (c) {
                return c.indexOf(v.toLowerCase()) === 0 && c !== v.toLowerCase();
            })[0];
        ghost.firstChild.textContent = m ? v : "";
        ghost.lastChild.textContent = m ? m.slice(v.length) : "";
        return m;
    }
    input.addEventListener("input", suggest);

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        run(input.value);
        input.value = "";
        suggest();
    });
    input.addEventListener("keydown", function (e) {
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            hi = Math.max(0, Math.min(hist.length, hi + (e.key === "ArrowUp" ? -1 : 1)));
            input.value = hist[hi] || "";
            suggest();
        } else if (e.key === "Tab" || (e.key === "ArrowRight" && input.selectionStart === input.value.length)) {
            var m = suggest(); // empty prompt: Tab still moves focus as usual
            if (m) {
                e.preventDefault();
                input.value = m;
                suggest();
            }
        } else if (e.key === "l" && e.ctrlKey) {
            e.preventDefault();
            run("clear");
        }
    });
    out.addEventListener("click", function (e) {
        var b;
        if ((b = e.target.closest("[data-cmd]"))) {
            run(b.dataset.cmd);
            if (fine) focusInput();
        } else if ((b = e.target.closest(".game"))) open(b);
        else if ((b = e.target.closest(".copy"))) copy(b);
    });
    // clicking empty screen focuses the prompt, unless the visitor is selecting text
    scroll.addEventListener("click", function (e) {
        if (!e.target.closest("a, button, input") && !String(getSelection())) focusInput();
    });
    // typing anywhere goes to the prompt; on the landing, arrows move through the menu
    document.addEventListener("keydown", function (e) {
        if (!overlay.hidden || document.activeElement === input) return;
        if (onMenu()) {
            var i = [].indexOf.call(items, document.activeElement);
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                var d = e.key === "ArrowUp" ? -1 : 1;
                items[i < 0 ? 0 : (i + d + items.length) % items.length].focus();
                return;
            }
            if (e.key === "Enter" && i < 0) {
                e.preventDefault();
                start("help");
                return;
            }
        }
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            start();
            focusInput();
        }
    });
    mq.addEventListener("change", setMode);
    setMode();
    if (fine) focusInput();
    /* boot sequence */
    (function () {
        var el = document.getElementById("bootseq");
        if (!el) return;
        if (reduce) {
            el.remove();
            return;
        }

        var out = document.getElementById("bootlines");
        var ph = root.getAttribute("data-phosphor");
        var tube = ph === "amber" ? "P3 AMBER" : ph === "white" ? "P4 WHITE" : "P1 GREEN";
        var n = document.getElementById("t-games").content.querySelectorAll(".game").length;
        var bt = [],
            ended = false;
        var at = function (ms, fn) {
            bt.push(setTimeout(fn, ms));
        };
        var add = function (html) {
            var d = document.createElement("div");
            d.innerHTML = html;
            out.appendChild(d);
            return d;
        };

        function finish() {
            if (ended) return;
            ended = true;
            bt.forEach(clearTimeout);
            document.removeEventListener("keydown", skipKey, true);
            el.classList.add("done");
            if (fine) focusInput();
            var gone = false;
            var kill = function () {
                if (gone) return;
                gone = true;
                el.hidden = true;
                el.remove();
            };
            el.addEventListener("transitionend", kill);
            setTimeout(kill, 500);
        }
        function skipKey(e) {
            if (e.key === "Tab") return;
            e.preventDefault(); // the skip key shouldn't reach the landing or the prompt
            e.stopPropagation();
            finish();
        }
        el.addEventListener("click", finish);
        document.addEventListener("keydown", skipKey, true);

        var t = 750;
        at(t, function () {
            add('<span class="big">NUGIL-220 ROM BIOS v2.6</span>   (C) HNWNUGIL');
            add("&nbsp;");
        });
        t += 250;
        at(t, function () {
            var line = add("MEMORY TEST ........ <b>0K</b>"),
                k = 0;
            var b = line.querySelector("b");
            (function tick() {
                k = Math.min(640, k + 32);
                b.textContent = k + "K" + (k === 640 ? " OK" : "");
                if (k < 640) at(28, tick);
            })();
        });
        t += 750;
        at(t, function () {
            add("DETECTING CRT ...... <b>" + tube + " OK</b>");
        });
        t += 260;
        at(t, function () {
            add("KEYBOARD ........... <b>OK</b>");
        });
        t += 260;
        at(t, function () {
            add("MOUNT /dev/itch .... <b>" + n + " TITLES OK</b>");
            add("&nbsp;");
        });
        t += 320;
        at(t, function () {
            var line = add("LOADING PORTFOLIO.SYS <b>[..........]</b>"),
                k = 0;
            var b = line.querySelector("b");
            (function tick() {
                k++;
                b.textContent = "[" + "#".repeat(k) + ".".repeat(10 - k) + "] " + k * 10 + "%";
                if (k < 10) at(70, tick);
            })();
        });
        t += 900;
        at(t, function () {
            add("&nbsp;");
            add('<span class="big">BOOT OK. WELCOME, VISITOR.</span>');
        });
        t += 650;
        at(t, finish);
    })();

    document.addEventListener("keydown", function (e) {
        if (overlay.hidden) return;
        if (e.key === "Escape") {
            e.preventDefault();
            close();
        } else if (e.key === "Tab") {
            e.preventDefault();
            (document.activeElement === go ? no : go).focus();
        }
    });
})();
