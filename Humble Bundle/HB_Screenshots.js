// ==UserScript==
// @name:zh-CN      HB截图助手
// @name            HB_Screenshots
// @namespace       https://blog.chrxw.com
// @supportURL      https://blog.chrxw.com/scripts.html
// @contributionURL https://afdian.com/@chr233
// @version         2.11
// @description     一键生成密钥截图
// @description:zh-CN  一键生成密钥截图
// @author          Chr_
// @license         AGPL-3.0
// @icon            https://blog.chrxw.com/favicon.ico
// @require         https://lib.baomitu.com/html2canvas/1.4.1/html2canvas.min.js
// @require         https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.all.min.js
// @include         https://www.humblebundle.com/home/library/*
// @grant           GM_setClipboard
// @grant           GM_addStyle
// ==/UserScript==

(() => {
    "use strict";
    // 初始化
    let GTimer = 0;

    GM_addStyle(`
        div.hb_panel {
  position: fixed;
  left: 50px;
  top: 50px;
  z-index: 200;
  margin: 10px;
  background-color: chocolate;
  border: solid brown 1px;
  display: flex;
}
div.hb_cnv {
  max-height: 200px;
  overflow: scroll;
}
div.hb_panel button {
  padding: 10px;
  margin: 5px;
  background-color: purple;
}
button.hb_sc {
  position: relative;
  left: -50px;
  top: 0;
}

`);

    (() => {
        setInterval(() => {
            addGUI();
        }, 1000);
        GTimer = setInterval(() => {
            waitLoading();
        }, 5000);
    })();
    function addGUI() {
        function genBtn(txt, foo) {
            const b = document.createElement("button");
            b.textContent = txt;
            b.addEventListener("click", foo);
            b.style.cssText = "font-size: 14px;margin: 2px;";
            return b;
        }

        const divBtns = document.createElement("div");
        divBtns.className = "hb_panel";
        document.body.appendChild(divBtns);

        const btnScraper = genBtn("刮Key", scraperKeys);
        divBtns.appendChild(btnScraper);

        const btnFix = genBtn("修复Key", fixKey);
        divBtns.appendChild(btnFix);

        const btnGenImg = genBtn("截图", genImage);
        divBtns.appendChild(btnGenImg);

        const label = document.createElement("label");
        label.textContent = " 复制为: ";
        label.style.fontSize = "14px";
        divBtns.appendChild(label);

        const btnCopyTxt = genBtn("纯文本", copyTxt);
        divBtns.appendChild(btnCopyTxt);

        const btnCopyCSV = genBtn("CSV", copyCSV);
        divBtns.appendChild(btnCopyCSV);

        const btnCopyMD = genBtn("Markdown", copyMD);
        divBtns.appendChild(btnCopyMD);

        const btnCopyHTML = genBtn("HTML表格", copyHTML);
        divBtns.appendChild(btnCopyHTML);

        const divCnv = document.createElement("div");
        divCnv.className = "hb_cnv";
        divCnv.style.display = "none";
    }
    function waitLoading() {
        if (document.querySelector("div.key-list h4") != null) {
            clearInterval(GTimer);
            addRemover();
        }
    }
    function addRemover() {
        function genBtn(ele) {
            const b = document.createElement("button");
            b.className = "hb_sc";
            b.addEventListener("click", () => { ele.innerHTML = ""; });
            b.textContent = "×";
            b.title = "隐藏Key(刷新恢复)";
            return b;
        }
        const keys = document.querySelectorAll("div.key-list>div");
        if (keys) {
            for (let ele of keys) {
                const btn = genBtn(ele);
                ele.appendChild(btn);
            }
        }
    }
    function scraperKeys() {
        showAlert(null, "功能适配中……", "info", undefined, undefined, 2000);
        return;

        const btns = document.querySelectorAll("div.flex.flex-col.gap-4 button.preserve-brand-colors");
        if (btns) {
            let i = 0;
            let t = setInterval(() => {
                if (i < btns.length) {
                    const btn = btns[i++];
                    if (btn.querySelector("span")) {
                        btn.click();
                    }
                } else {
                    clearInterval(t);
                    showAlert("", "刮开完成, 即将自动刷新", "success", undefined, undefined, 1000);
                    setTimeout(() => {
                        window.location.reload();
                    }, 800);
                }
            }, 1000);
        } else {
            showAlert("", "没有检测到可刮的Key", "warning", undefined, undefined, 1000);
        }
    }
    function fixKey() {
        const warpers = document.querySelectorAll("div[class*='sm:max-w-[248px]']");
        for (let w of warpers) {
            w.classList.remove("sm:max-w-[248px]");
        }
        showAlert("", "修复成功", "success", undefined, undefined, 1000);
    }
    async function genImage() {
        window.stop();
        showAlert("", "图片生成中...", "info", undefined, undefined, 1000);

        fixKey();

        const Start = new Date().getTime();
        const steam = document.querySelector(".sr-user");
        // const helps = document.querySelectorAll("div[class*='group/alert']");

        const btns = document.querySelectorAll("div.bg-card.flex.flex-col");
        if (btns || btns.length > 0) {
            if (steam) {
                steam.style.display = "none";
            }
            // if (helps) {
            //     for (const ele of helps) {
            //         ele.style.display = "none";
            //     }
            // }
            // divCnv.style.display = "";
            const keyArea = document.querySelector("div.flex.flex-col.gap-4");
            const canvas = await html2canvas(keyArea, {
                imageTimeout: 10,
                logging: false,
            });
            // const img = document.createElement("img");
            // img.src = canvas.toDataURL("image/png");
            // divCnv.innerHTML = "";
            // divCnv.appendChild(img);
            if (steam) {
                steam.style.display = "";
            }
            // if (helps) {
            //     for (const help of helps) {
            //         help.style.display = "";
            //     }
            // }
            const End = new Date().getTime();

            Swal.fire({
                text: `图片生成完成, 右键图片复制, 耗时 ${End - Start} ms`,
                imageUrl: canvas.toDataURL("image/png"),
                width:1000,
                imageAlt: "Key 截图"
            });
        } else {
            showAlert("", "Key列表为空?\n或许是卡DOM了, 刷新一下即可", "warning", "Ok", null, 1000);
        }
    }
    function parseKeys() {
        const data = [];
        const keys = document.querySelectorAll("div.bg-card.flex.flex-col");
        if (keys) {
            for (let key of keys) {
                const title = key.querySelector("div.text-accent");
                const keyStr = key.querySelector("button>span.min-w-0.shrink.truncate");
                if (title && keyStr) {
                    data.push([title.textContent.trim(), keyStr.textContent]);
                } else {
                    console.log(title, keyStr);
                }
            }
        }
        return data;
    }

    function copyTxt() {
        const data = parseKeys();
        const list = [];
        for (let [title, key] of data) {
            list.push(`${title}  ${key}`);
        }
        setClipboard(list.join("\n"), "text");
        showAlert("", "复制成功", "success", undefined, undefined, 1000);
    }
    function copyCSV() {
        const data = parseKeys();
        const list = ["游戏名, Key"];
        for (const [title, key] of data) {
            list.push(`${title}, ${key}`);
        }
        setClipboard(list.join("\n"), "text");
        showAlert("", "复制成功", "success", undefined, undefined, 1000);
    }
    function copyMD() {
        const data = parseKeys();
        const list = ["| 游戏名 | Key |", "| --- | --- |"];
        for (const [title, key] of data) {
            list.push(`| ${title} | ${key} |`);
        }
        setClipboard(list.join("\n"), "text");
        showAlert("", "复制成功", "success", undefined, undefined, 1000);
    }
    function copyHTML() {
        const data = parseKeys();
        const tdCss = "style=\"padding:5px 10px;border-top:1px solid;\"";
        const list = [
            "<table style=\"border-collapse:collapse;margin-bottom:0.7em;\">",
            "<tr><th>游戏名</th><th>Key</th></tr>"
        ];
        for (let [title, key] of data) {
            list.push(`<tr><td ${tdCss}>${title}</td><td ${tdCss}>${key}</td></tr>`);
        }
        list.push("</table>");
        setClipboard(list.join("\n"), "html");
        showAlert("", "复制成功", "success", undefined, undefined, 1000);
    }
    function setClipboard(data, dataType = "text") {
        GM_setClipboard(data, dataType);
    }
    function showAlert(title, text, icon = "info", confirmButtonText = undefined, cancelButtonText = undefined, timeOut = 0) {
        const dialog = Swal.fire({
            title,
            text,
            theme: 'auto',
            icon,
            confirmButtonText,
            cancelButtonText
        });

        if (timeOut > 0) {
            setTimeout(() => dialog.close(), timeOut);
        }
    }
})();