# V0.1 Requirements

## 1. Purpose

V0.1 is the first implementation slice of the product.

It exists to prove that the product can reliably capture work, preserve provenance, represent tasks and contexts separately, maintain one visible active context, and move confirmed work into a usable current-context working state.

V0.1 is not the full assistant, not the full V1 product, and not a mature attention scheduler.

## 2. Product Definition

The product is a local-first, single-user work and attention system.

It combines:

* a structured work graph
* context-aware resumption
* early attention-bearing work selection

V0.1 must preserve the distinction between:

* `Task` as the unit of work
* `Project` as the deliverable or work container
* `Context` as the attention and resumption container
* `ActiveContext` as the context the user is currently in

## 3. V0.1 User Outcome

By the end of V0.1, the user must be able to:

1. Capture a piece of work quickly.
2. See where captured work lives.
3. Confirm or discard candidate work.
4. Maintain a visible current context.
5. Assign work to a context before acting on it.
6. Resume the current context with enough information to know what to do next.
7. Trust that captured work is not silently lost.

## 4. Required Scope

V0.1 must include:

* manual typed capture
* clipboard-based capture
* provenance for every captured item
* inbox candidate creation
* confirmed backlog task creation
* task creation and editing
* project association where needed
* dependency association where needed
* context creation and editing
* exactly one active context
* manual active-context switching
* current-context workspace
* next human action for the active context
* context-local attention-bearing task selection
* context assignment before any task enters attention-bearing UI
* visible handling of contextless backlog tasks
* basic discard, confirm, and edit flows for inbox items
* basic completed or dropped task states
* local-first persistence

## 5. Explicitly Out of Scope

V0.1 must not include:

* full cross-context scheduling
* `Today / Upcoming` planning
* calendar ownership
* reminders or notifications
* external actions
* external sync
* multi-user collaboration
* workspace restoration
* autonomous agent execution
* policy-based automation
* rich context administration
* mature passive desktop inference
* opaque automatic restructuring of work

If passive desktop signals already exist in the codebase, V0.1 may expose them only as manually reviewable candidate inputs. They must not silently create confirmed work or attention-bearing work.

## 6. Required Objects

V0.1 must support the following product objects:

* `CaptureRecord`
* `InboxItem`
* `Task`
* `Project`
* `DependencyLink`
* `Context`
* `ActiveContext`

V0.1 may defer the following objects unless needed for compatibility with existing code:

* `WaitingItem`
* `EventItem`
* `ExternalRun`
* `AttentionPlan`
* `CalendarBlock`

## 7. Capture Requirements

V0.1 must support three capture categories.

### 7.1 Typed Manual Capture

Typed manual capture is required.

It is the primary explicit capture path.

It must allow the user to quickly enter a work item in their own words.

Typed manual capture should usually create a confirmed backlog task.

It may create an inbox candidate instead when the captured input is ambiguous or incomplete.

### 7.2 Clipboard Capture

Clipboard capture is required.

It must allow the user to capture the current clipboard contents as work-relevant input.

Clipboard capture may create either:

* a confirmed backlog task
* an inbox candidate

Clipboard capture must preserve that the source was clipboard-based.

### 7.3 Reviewable Candidate Capture

Reviewable candidate capture is required as a product capability, but full passive desktop inference is not required in V0.1.

V0.1 must support the ability to create an inbox candidate from a capture source that is not immediately confirmed as real work.

This category exists to prepare for passive desktop suggestions later.

In V0.1, these candidates may be created through a manual or development/test path.

Reviewable candidate capture must not silently create confirmed work.

### 7.4 Deferred Capture Types

The following capture types are out of scope for V0.1:

* email ingestion
* calendar ingestion
* browser tab ingestion
* file-system watching
* screenshot or OCR capture
* voice capture
* chat or messaging ingestion
* GitHub/Jira/Linear integration capture
* autonomous passive desktop inference that creates confirmed work

### 7.5 Universal Capture Rules

Every supported capture path must create a `CaptureRecord`.

Every `CaptureRecord` must preserve:

* source type
* capture time
* enough original content or reference data to explain where the work came from

No supported capture path may silently drop user input.

Candidate work must remain reviewable before promotion into confirmed work.

## 8. Inbox Requirements

The inbox is the candidate intake queue.

V0.1 inbox items must support:

* review
* edit
* confirm
* discard
* project association
* dependency association
* context association

Confirmed inbox items must become real tasks.

Discarded inbox items must remain auditable enough to avoid silent loss.

## 9. Backlog Requirements

The backlog is the confirmed work queue.

V0.1 backlog tasks may be contextless.

Contextless backlog tasks must remain outside attention-bearing UI until a context is assigned.

Backlog must make it clear whether a task has:

* a project
* a context
* dependency information
* source provenance

## 10. Context Requirements

A context is a durable attention and resumption container.

V0.1 contexts must support:

* title
* status
* optional project association
* notes or current state
* next human action
* task association

A context may contain zero tasks.

If a context has a project association, tasks assigned into that context must be compatible with that project or be assigned to that project during organization.

## 11. ActiveContext Requirements

There must always be exactly one `ActiveContext`.

The active context must be visible in normal product use.

The user must be able to manually switch active context.

When the active context changes, the product must show:

* the selected context
* current state or notes
* next human action
* context-local work

If no task-driven context is selected, the product must use an ambient context rather than leaving the user without an active context.

## 12. Attention-Bearing Work Requirements

V0.1 attention-bearing work is limited to the current-context workspace.

A task may not appear in attention-bearing UI unless it has a context.

When a contextless task is selected for attention, the product must:

1. try to assign it to an existing fitting context
2. otherwise create or require creation of a persistent single-task context

The product must not present context-local next tasks as a full cross-context scheduler.

## 13. Required Surfaces

V0.1 must include these user-facing surfaces:

1. Capture entry
2. Inbox
3. Backlog
4. ActiveContext control
5. Current context workspace

The current context workspace must show:

* active context
* current state or notes
* next human action
* context-local tasks
* nearby inbox or backlog items when relevant

## 14. Trust and Safety Requirements

Important work must be traceable to its source.

Passive or inferred inputs must not silently create high-value durable structure.

Low-confidence or ambiguous inputs must remain reviewable.

External actions are not allowed in V0.1.

The product must avoid opaque autonomy.

Any automatic context assignment or context creation must be visible and auditable.

## 15. Persistence Requirements

V0.1 must preserve user data across app restarts.

Persistent data must include:

* captures
* inbox items
* tasks
* projects
* dependency links
* contexts
* active context state
* provenance metadata

The product must remain local-first.

## 16. Quality Requirements

V0.1 should feel lightweight.

The user should not need to manage the system more than the work itself.

Common flows should be low-friction:

* capture work
* review inbox
* confirm a task
* switch context
* resume current context
* move a task into current attention

The product should make it hard to lose work and easy to understand what is currently active.

## 17. Acceptance Criteria

V0.1 is complete when:

* typed capture creates a traceable capture record
* clipboard capture creates a traceable capture record
* capture records become inbox candidates or confirmed backlog tasks
* inbox candidates can be edited, confirmed, or discarded
* confirmed work appears in backlog
* backlog tasks may exist without context
* contextless tasks cannot appear in attention-bearing UI
* selecting a contextless task for attention triggers context assignment or single-task context creation
* there is always exactly one active context
* the active context is visible
* the user can manually switch active context
* switching active context reveals notes/current state and next human action
* context-local tasks appear in the current context workspace
* project and context organization remain separate
* provenance remains visible for captured work
* no supported capture path silently drops work
* external actions are impossible in V0.1
* the product remains usable without AI, sync, calendar integration, or automation

## 18. Agent Implementation Boundary

This document defines requirements only.

The coding agent may decide:

* file structure
* component structure
* storage schema
* implementation sequence
* internal service boundaries
* UI library usage
* validation implementation
* test organization
* naming conventions where not product-facing

The coding agent may not change:

* core product vocabulary
* context-before-attention rule
* provenance requirement
* exactly-one-active-context rule
* local-first requirement
* V0.1 out-of-scope boundaries
* separation between tasks, projects, and contexts
