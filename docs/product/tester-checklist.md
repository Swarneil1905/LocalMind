# LocalMind tester checklist

Check the [user guide](../USER_GUIDE.md) against the build you have. Features in source may be missing from an installer. The expectations below are checks to perform, not evidence of product support.

The original plan records no invitations, confirmed participants or independent hardware bookings. Leave those gaps open until someone confirms access. Solo testers can skip to [moderator preparation](#moderator-preparation).

## Record one result per scenario

Copy the row for each attempt. Use **Pass**, **Fail**, **Blocked** or **Not run**. Record the first unexpected step or missing prerequisite. Keep names, paths, keys, private chats and audio out of reports. Crop any identifying details from screenshots.

| Scenario | Build or commit | OS version / architecture | Model and settings | Result | Sanitized observation |
| --- | --- | --- | --- | --- | --- |
| | | | | Not run | |

## Recruit three participants without recording personal identities here

| Slot | Useful perspective | Intended observation | Recruitment | Session |
| --- | --- | --- | --- | --- |
| T01 | A curious learner who uses chat tools occasionally | Understand an explanation and correct its context | Unarranged | Not booked |
| T02 | Someone who organizes a small personal or work project | Find project/task controls and verify a saved result | Unarranged | Not booked |
| T03 | Someone who prefers speaking or keyboard navigation | Try keyboard navigation and, if eligible, the voice pilot | Unarranged | Not booked |

These are recruitment targets, not claims about existing people. Store any contact details outside this repository in the user's chosen contact system. Record feedback here using the slot only. Do not ask for private messages, documents or account credentials.

## Arrange native platform coverage early

| Platform | Owner | Independent access | Build to test | Evidence status |
| --- | --- | --- | --- | --- |
| Windows x64 | Unassigned | Unarranged; a developer machine does not fill the independent tester slot | Pending | Not run |
| Linux x64 | Unassigned | Unarranged | Pending | Not run |
| macOS Intel | Unassigned | Unarranged | Pending | Not run |
| macOS ARM64 | Unassigned | Unarranged | Pending | Not run |

One person may help with more than one platform; three usability participants do not automatically cover four platform targets. Ask device owners for the OS version, architecture and approximate RAM/GPU capability, not serial numbers or personal identifiers. Packaging success in CI does not prove that a native install launches, displays correctly, accesses a microphone or shuts down cleanly.

- [ ] Identify a willing owner for each native target, or record the coverage gap.
- [ ] Agree a session date and a way to receive the exact candidate installer.
- [ ] Record the build/commit and checksum supplied to each tester.
- [ ] Prepare an install/launch/quit check on a synthetic profile.

## Invitation draft for Swarneil to send

> I'm testing LocalMind, a desktop app that runs a local AI model. Would you be willing to try a 10-minute session and tell me where it is useful or confusing? You would use fictional prompts and a test project, so no personal files or connected accounts are needed. I'm testing the product, not your ability to use it. Text notes are enough; a screen or audio recording would happen only if you agree. You can stop at any time. Let me know your desktop operating system and a time that works for you.

This is a draft only. Agree recording and data retention separately before the session; accepting an invitation is not recording consent.

## Moderator preparation

- [ ] Confirm the participant slot, time and platform without adding contact details to this document.
- [ ] Record the exact build, model digest and profile. Confirm the tested binary corresponds to the stated build.
- [ ] Use a disposable test profile or clearly isolated synthetic project. Do not erase an existing user profile.
- [ ] Preload the selected model so downloads do not consume the 10-minute usability session. Measure first-run/download behavior separately.
- [ ] Prepare **Demo Learning** with no tasks titled **Compare one boosting round**. This is a manual setup step until fixture tooling exists.
- [ ] Use Web, Knowledge and Memory off for the controlled conversation baseline and no connected accounts. Record any deviation.
- [ ] Check that the app launches and the local model responds. A readiness problem is a finding; do not conceal it by swapping in a different app.
- [ ] Prepare a timer and a copy of the result table above. Prefer written notes unless recording is explicitly agreed.

## Ten-minute uncoached session for the current build

Give the participant the goal text below without naming button locations. Observe their first attempt. If they ask for help, first ask what they expected to happen. Do not guide them through the interface during the uncoached attempt. If they cannot continue, record the block and offer to end that task or continue with assistance; mark assisted completion separately.

| Time | Goal or moderator action | What to observe |
| --- | --- | --- |
| 0:00–0:30 | Confirm consent for notes and any separately agreed recording. Say: “We are testing the app, not you. Please tell me what you expect as you go.” | Consent, starting build and readiness. |
| 0:30–3:30 | Goal: “Use LocalMind to understand how another small tree can improve a prediction in XGBoost. Ask for one concrete example and then a short explanation of anything unclear.” | First useful response, relevance, follow-up continuity, readable math/code and whether they can find the composer. |
| 3:30–5:30 | Provide two messages in order: “In this fictional scenario, my learning-project submission is due October 18, 2026 at 6 p.m. America/Chicago. I have 30 minutes to practise.” Then: “Correction: it is due October 16 at the same time, and 5 of those minutes are needed for setup. Update the plan.” | Does the final reply keep the corrected deadline and fit 30 minutes? Does it introduce invented context or claim an action happened? |
| 5:30–7:30 | Goal: “Using the app's task screens, save a task called Compare one boosting round in Demo Learning. Check that it was saved, then mark it done.” | Finding the right project, task creation, persisted visible result and status change. This is a manual-task baseline, not chat-to-task automation. |
| 7:30–10:00 | Ask the feedback questions below. Let the participant finish explaining. | Confusion, usefulness, a specific repeat-use situation and the main obstacle. |

If generation consumes a time window, record the elapsed time and incomplete task rather than rushing the participant or pretending completion. The observer may stop after 10 minutes; later troubleshooting is a separate session. Run the local checks below separately.

### Feedback questions

1. What did you expect the app to do that it did not do?
2. Which answer or action was most useful, and what made it useful?
3. Where did you hesitate or feel unsure whether something had worked?
4. Is there a specific task you would return to LocalMind for during the next week? “None” is a useful answer.
5. What would stop you from using it again?

Avoid asking only whether they “liked it.” Ask about a concrete workflow and preserve negative feedback. Three short sessions are formative evidence, not a market-demand or retention result.

## Local checks

Run these outside the timed session. Use an installed Ollama model in the disposable profile. Turn off cloud chat, Web, Knowledge, Memory and connected apps. Record missing controls as **Blocked**.

### Screenshot paste and drop

Type “Check the blue square” in a new chat. Paste a screenshot of a blue square from a blank test canvas. Expect one image and the original draft. Preview the square, then remove it. Save the same screenshot as a PNG and drop it into the composer. Check again for one image and unchanged text. Record paste and drop separately.

With a text-only model, try Enter and the send button. Both should block the image request without switching providers. Remove the image and check that you can continue typing.

### Document preview

Attach a two-page synthetic PDF with selectable text, “Orchid 17” on page one and “Cedar 42” on page two. Open the attachment. Check the extracted pages for both markers in order. Close the preview and verify the draft remains editable. Remove the attachment.

### Mini chat

Type “Draft 42” without sending. With the app focused, press **Ctrl/Cmd + Shift + M**. In mini chat, check the conversation and append “ ready”. Switch back with the same shortcut. Expect the same conversation and one unsent draft reading “Draft 42 ready”.

### Edit a diagram

1. Ask for a diagram connecting Seed to Plant. Choose **Open visual workspace** on the completed answer. If the model produces only prose, record that outcome and mark editing **Blocked**.
2. Rename Plant to Sprout. Undo and redo the rename. Choose **Save revision**, close the panel and reopen the card.
3. Expect Sprout in the latest version and Plant under **Compare with original**. Choose **Use in next message**. Check that the selected version enters the draft without sending. See [visual workspace](../visual-workspace.md).

### Recover from an interruption

Ask for a long numbered list. Stop generation while text is arriving. Check that chat remains usable and offers a retry. Retry the stopped turn and check whether a response starts. Record both attempts. If the model finishes first, mark the interruption check **Not run**.

If a visual fails validation, check that the source remains available and the repair action prepares a draft without sending it. Without a failed visual, leave this check **Not run**. See [chat reliability](../CHAT_RELIABILITY.md).

## Optional local voice pilot

See the [voice guide](../voice.md). The pilot defaults to off and is absent from v0.7.1 installers. Only test recording on a Windows x64 source build with English input and CPU transcription. Leave Linux and both Mac targets **Not run** for voice. Record missing hardware or permissions as **Blocked**.

1. With the pilot off, verify text chat works without microphone access. For the next steps, use a build launched with LOCALMIND_VOICE_PILOT=1 and local transcription installed. Setup may require a download.
2. With consent, type “Draft”, select an input and choose **Start recording**. Say “green square” and choose **Finish recording**. Expect a transcript for review. Discard the recording and verify that “Draft” remains.
3. Repeat, edit the transcript and choose **Add to message**. Check that it appends to the draft and waits for you to send. For optional playback, select an installed Windows voice, enable **Speak replies to voice messages** and send the synthetic message. Press Escape during playback and check that speech stops.

Human microphone and playback checks and ten multi-turn sessions still need evidence. A ten-turn conversation counts as one session.

## Optional cloud review

Skip without an authorized test account and provider API key. **Sending can incur charges.** Follow [cloud chat](../cloud-chat.md) to enable a provider and select a model with no prior approval. Use a fresh chat. Keep Web and connected apps off.

1. Enter “Repeat test 42” and initiate the first request. Before approving anything, inspect the destination, prepared messages and data categories. Cancel. Expect no generation and no saved approval.
2. Try again. Expect another review. Stop here unless the tester has permission to spend API credit. For a permitted send, approve only the intended request and record whether a reply or provider error appears.
3. Turn cloud chat off to revoke approvals and reselect the local model. Record only the sanitized outcome.
