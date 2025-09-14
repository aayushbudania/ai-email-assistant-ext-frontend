console.log('AI Email Assistant')

function findComposeToolBar () {
    const selectors = ['.btC', '.aDh', '[role="toolbar"]', '.gU.Up'];
    for (const selector of selectors) {
        const toolbar = document.querySelector(selector);

        if (toolbar) return toolbar;
    }

    return null;
}

function createAIButton() {
    const button = document.createElement('div');
    button.className = 'T-I J-J5-Ji aoO v7 T-I-atl L3';
    button.style.marginRight = '8px';
    button.innerHTML = 'Generate AI Response';
    button.setAttribute('role', 'button');
    button.setAttribute('data-tooltip', 'Generate AI Response');
    return button;
}

function getEmailContent() {
    const selectors = [
        '.h7',
        '.a3s.aiL',
        '.gmail_quote',
        '[role=presentation]'
    ];

    for (const selector of selectors) {
        const content = document.querySelector(selector);

        if (content) return content.innerText.trim();
    }

    return '';
}

function injectButton () {
    const isBtnExist = document.querySelector('.ai-reply-btn');

    if (isBtnExist) {
        isBtnExist.remove();
    }

    const toolbar = findComposeToolBar();

    if (!toolbar) {
        console.log("toolbar not found");
        return;
    }

    console.log("Toolbar found");

    const button = createAIButton();
    button.classList.add('.ai-reply-btn');

    button.addEventListener('click', async () => {
        try {
            button.innerHTML = "Generating...";
            button.disabled = true;
            const emailContent = getEmailContent();

            console.log("Before API Call");

            const response = await fetch('http://localhost:8080/api/email/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    emailContent: emailContent,
                    tone: 'Professional'
                })
            })

            console.log("After API Call");

            if (!response.ok) throw Error("API Request Failed");

            const generatedReply = await response.text();

            const composeBox = document.querySelector(
                '[role="textbox"][g_editable="true"]'
            )

            if (composeBox) {
                composeBox.focus();
                document.execCommand('insertText', false, generatedReply);
            }
        } catch (error) {
            console.log("Error In Generating Response");
        } finally {
            console.log("Success");
            button.innerHTML = "Generate AI Response";
            button.disabled = false;
        }
    });

    toolbar.insertBefore(button, toolbar.firstChild);
}

const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
        const addedNodes = Array.from(mutation.addedNodes);
        const hasComponentNode = addedNodes.some(node =>
            node.nodeType === node.ELEMENT_NODE &&
            (node.matches('.aDh, .btC, [role="dialog"]')
            || node.querySelector('.aDh, .btC, [role="dialog"]'))
        )

        if (hasComponentNode) {
            console.log("Email Component Node generated");
            setTimeout(injectButton, 50);
        }
    }
})

observer.observe(document.body, {
    childList: true,
    subtree: true
})