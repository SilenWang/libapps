[TOC]


# Global





* * *

### ScrollPort(rowProvider) 

A 'viewport' view of fixed-height rows with support for selection and
copy-to-clipboard.

'Viewport' in this case means that only the visible rows are in the DOM.
If the rowProvider has 100,000 rows, but the ScrollPort is only 25 rows
tall, then only 25 dom nodes are created.  The ScrollPort will ask the
RowProvider to create new visible rows on demand as they are scrolled in
to the visible area.

This viewport is designed so that select and copy-to-clipboard still works,
even when all or part of the selection is scrolled off screen.

Note that the X11 mouse clipboard does not work properly when all or part
of the selection is off screen.  It would be difficult to fix this without
adding significant overhead to pathologically large selection cases.

The RowProvider should return rows rooted by the custom tag name 'x-row'.
This ensures that we can quickly assign the correct display height
to the rows with css.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| rowProvider | `RowProvider` | | An object capable of providing rows as
    raw text or row nodes. |



### Selection(scrollPort) 

Proxy for the native selection object which understands how to walk up the
DOM to find the containing row node and sort out which comes first.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| scrollPort | `hterm.ScrollPort` | | The parent hterm.ScrollPort instance. |



### findFirstChild() 

Given a list of DOM nodes and a container, return the DOM node that
is first according to a depth-first search.

Returns null if none of the children are found.




### sync() 

Synchronize this object with the current DOM selection.

This is a one-way synchronization, the DOM selection is copied to this
object, not the other way around.




### decorate() 

Turn a div into this hterm.ScrollPort.




### setFontFamily(fontFamily, opt_smoothing) 

Select the font-family and font-smoothing for this scrollport.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| fontFamily | `string` | | Value of the CSS 'font-family' to use for this
    scrollport.  Should be a monospace font. |
| opt_smoothing | `string` | | Optional value for '-webkit-font-smoothing'.
    Defaults to an empty string if not specified. |



### setUserCss() 

Set a custom stylesheet to include in the scrollport.

Defaults to null, meaning no custom css is loaded.  Set it back to null or
the empty string to remove a previously applied custom css.




### getScreenSize() 

Get the usable size of the scrollport screen.

The width will not include the scrollbar width.




### getScreenWidth() 

Get the usable width of the scrollport screen.

This the widget width minus scrollbar width.




### getScreenHeight() 

Get the usable height of the scrollport screen.




### getDocument() 

Return the document that holds the visible rows of this hterm.ScrollPort.




### getScreenNode() 

Returns the x-screen element that holds the rows of this hterm.ScrollPort.




### resetCache() 

Clear out any cached rowNodes.




### setRowProvider(rowProvider) 

Change the current rowProvider.

This will clear the row cache and cause a redraw.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| rowProvider | `Object` | | An object capable of providing the rows
    in this hterm.ScrollPort. |



### invalidate() 

Inform the ScrollPort that the root DOM nodes for some or all of the visible
rows are no longer valid.

Specifically, this should be called if this.rowProvider_.getRowNode() now
returns an entirely different node than it did before.  It does not
need to be called if the content of a row node is the only thing that
changed.

This skips some of the overhead of a full redraw, but should not be used
in cases where the scrollport has been scrolled, or when the row count has
changed.




### setFontSize() 

Set the font size of the ScrollPort.




### getFontSize() 

Return the current font size of the ScrollPort.




### measureCharacterSize(opt_weight) 

Measure the size of a single character in pixels.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| opt_weight | `string` | | The font weight to measure, or 'normal' if
    omitted. |

**Returns**: `hterm.Size`, A new hterm.Size object.


### syncCharacterSize() 

Synchronize the character size.

This will re-measure the current character size and adjust the height
of an x-row to match.




### resize() 

Reset dimensions and visible row count to account for a change in the
dimensions of the 'x-screen'.




### syncRowNodesDimensions_() 

Set the position and size of the row nodes element.




### scheduleRedraw() 

Schedule a redraw to happen asynchronously.

If this method is called multiple times before the redraw has a chance to
run only one redraw occurs.




### redraw_() 

Redraw the current hterm.ScrollPort based on the current scrollbar position.

When redrawing, we are careful to make sure that the rows that start or end
the current selection are not touched in any way.  Doing so would disturb
the selection, and cleaning up after that would cause flashes at best and
incorrect selection at worst.  Instead, we modify the DOM around these nodes.
We even stash the selection start/end outside of the visible area if
they are not supposed to be visible in the hterm.ScrollPort.




### drawTopFold_() 

Ensure that the nodes above the top fold are as they should be.

If the selection start and/or end nodes are above the visible range
of this hterm.ScrollPort then the dom will be adjusted so that they appear
before the top fold (the first x-fold element, aka this.topFold).

If not, the top fold will be the first element.

It is critical that this method does not move the selection nodes.  Doing
so would clear the current selection.  Instead, the rest of the DOM is
adjusted around them.




### drawBottomFold_() 

Ensure that the nodes below the bottom fold are as they should be.

If the selection start and/or end nodes are below the visible range
of this hterm.ScrollPort then the dom will be adjusted so that they appear
after the bottom fold (the second x-fold element, aka this.bottomFold).

If not, the bottom fold will be the last element.

It is critical that this method does not move the selection nodes.  Doing
so would clear the current selection.  Instead, the rest of the DOM is
adjusted around them.




### drawVisibleRows_() 

Ensure that the rows between the top and bottom folds are as they should be.

This method assumes that drawTopFold_() and drawBottomFold_() have already
run, and that they have left any visible selection row (selection start
or selection end) between the folds.

It recycles DOM nodes from the previous redraw where possible, but will ask
the rowSource to make new nodes if necessary.

It is critical that this method does not move the selection nodes.  Doing
so would clear the current selection.  Instead, the rest of the DOM is
adjusted around them.




### resetSelectBags_() 

Empty out both select bags and remove them from the document.

These nodes hold the text between the start and end of the selection
when that text is otherwise off screen.  They are filled out in the
onCopy_ event.




### cacheRowNode_() 

Place a row node in the cache of visible nodes.

This method may only be used during a redraw_.




### fetchRowNode_() 

Fetch the row node for the given index.

This will return a node from the cache if possible, or will request one
from the RowProvider if not.

If a redraw_ is in progress the row will be added to the current cache.




### selectAll() 

Select all rows in the viewport.




### getScrollMax_() 

Return the maximum scroll position in pixels.




### scrollRowToTop(rowIndex) 

Scroll the given rowIndex to the top of the hterm.ScrollPort.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| rowIndex | `integer` | | Index of the target row. |



### scrollRowToBottom(rowIndex) 

Scroll the given rowIndex to the bottom of the hterm.ScrollPort.

**Parameters**

| Name | Type | Attributes | Description |
|------|------|------------|-------------|
| rowIndex | `integer` | | Index of the target row. |



### getTopRowIndex() 

Return the row index of the first visible row.

This is based on the scroll position.  If a redraw_ is in progress this
returns the row that *should* be at the top.




### getBottomRowIndex() 

Return the row index of the last visible row.

This is based on the scroll position.  If a redraw_ is in progress this
returns the row that *should* be at the bottom.




### onScroll_() 

Handler for scroll events.

The onScroll event fires when scrollArea's scrollTop property changes.  This
may be due to the user manually move the scrollbar, or a programmatic change.




### onScrollWheel() 

Clients can override this if they want to hear scrollwheel events.

Clients may call event.preventDefault() if they want to keep the scrollport
from also handling the events.




### onScrollWheel_() 

Handler for scroll-wheel events.

The onScrollWheel event fires when the user moves their scrollwheel over this
hterm.ScrollPort.  Because the frontmost element in the hterm.ScrollPort is
a fixed position DIV, the scroll wheel does nothing by default.  Instead, we
have to handle it manually.




### onResize_() 

Handler for resize events.

The browser will resize us such that the top row stays at the top, but we
prefer to the bottom row to stay at the bottom.




### onCopy() 

Clients can override this if they want to hear copy events.

Clients may call event.preventDefault() if they want to keep the scrollport
from also handling the events.




### onCopy_() 

Handler for copy-to-clipboard events.

If some or all of the selected rows are off screen we may need to fill in
the rows between selection start and selection end.  This handler determines
if we're missing some of the selected text, and if so populates one or both
of the "select bags" with the missing text.




### onBodyKeyDown_() 

Focuses on the paste target on a ctrl-v keydown event, as in
FF a content editable element must be focused before the paste event.




### onPaste_() 

Handle a paste event on the the ScrollPort's screen element.




### handlePasteTargetTextInput_() 

Handles a textInput event on the paste target. Stops this from
propagating as we want this to be handled in the onPaste_ method.




### setScrollbarVisible() 

Set the vertical scrollbar mode of the ScrollPort.




### setScrollWheelMoveMultipler() 

Set scroll wheel multiplier. This alters how much the screen scrolls on
mouse wheel events.





* * *








