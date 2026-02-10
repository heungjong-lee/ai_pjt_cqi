# AI Insights Feature - Testing Checklist

## Pre-Testing Setup

1. ✅ Build successful (no TypeScript errors)
2. ✅ All files modified correctly
3. ✅ Documentation updated

## Manual Testing Steps

### Test 1: Basic Functionality
- [ ] Start the dev server: `cd frontend && npm run dev`
- [ ] Navigate to http://localhost:3000/finance-tracker
- [ ] Verify page loads without errors
- [ ] Check browser console for any errors

### Test 2: Minimum Transaction Requirement
- [ ] With default 5 sample transactions, click "✨ Get AI Insights"
- [ ] Button should be enabled (green/purple gradient)
- [ ] Verify no error about API key configuration
- [ ] API call should be initiated

### Test 3: Insufficient Data
- [ ] Clear all transactions
- [ ] Add only 1-2 transactions
- [ ] Click "✨ Get AI Insights" button
- [ ] Button should be disabled (gray)
- [ ] If somehow clicked, should show warning toast

### Test 4: Successful Insights Generation
- [ ] Ensure at least 3 transactions exist
- [ ] Click "✨ Get AI Insights"
- [ ] Loading spinner should appear on button
- [ ] After API response, insights panel should open
- [ ] Verify all sections display:
  - [ ] Summary text
  - [ ] Spending Patterns (3-5 items)
  - [ ] Anomalies (0-3 items)
  - [ ] Recommendations (4-6 items)
  - [ ] Budget Suggestions (3-5 items)

### Test 5: Caching
- [ ] Generate insights once
- [ ] Close the insights panel
- [ ] Click "✨ Get AI Insights" again immediately
- [ ] Should show "Loaded cached insights" toast
- [ ] Insights panel should open instantly (no API call)
- [ ] Verify same insights displayed

### Test 6: Refresh Insights
- [ ] Open cached insights
- [ ] Click the refresh button in insights panel
- [ ] Loading spinner should appear
- [ ] New API call should be made
- [ ] New insights should be generated

### Test 7: Error Handling - Network Issues
- [ ] Disconnect from internet
- [ ] Click "✨ Get AI Insights"
- [ ] Should show error toast with network message
- [ ] Reconnect and try again - should work

### Test 8: Different Transaction Volumes
- [ ] Test with 3 transactions → Should work
- [ ] Test with 10 transactions → Should work with better insights
- [ ] Test with 50+ transactions → Should work (may take longer)

### Test 9: Copy to Clipboard
- [ ] Generate insights
- [ ] Click "Copy to Clipboard" button
- [ ] Verify "Copied to clipboard!" toast appears
- [ ] Paste into a text editor - verify JSON format

### Test 10: UI Interactions
- [ ] Click outside insights panel → Should close
- [ ] Click X button → Should close
- [ ] Expand/collapse sections → Should work smoothly
- [ ] Verify all icons and styling display correctly

### Test 11: Multiple Sessions
- [ ] Add transactions
- [ ] Generate insights
- [ ] Refresh page
- [ ] Verify transactions persist (localStorage)
- [ ] Verify cached insights still available (within 1 hour)

### Test 12: Console Check
- [ ] Open browser DevTools Console
- [ ] Generate insights
- [ ] Verify no errors or warnings
- [ ] Check Network tab - should see POST to api.anthropic.com

## Expected API Call Details

### Request
- **URL**: `https://api.anthropic.com/v1/messages`
- **Method**: POST
- **Headers**:
  - `Content-Type: application/json`
- **Body**:
  ```json
  {
    "model": "claude-sonnet-4-20250514",
    "max_tokens": 2048,
    "messages": [
      {
        "role": "user",
        "content": "[prompt with transaction data]"
      }
    ]
  }
  ```

### Response
- **Status**: 200 OK
- **Body Structure**:
  ```json
  {
    "content": [
      {
        "type": "text",
        "text": "{\"summary\": \"...\", \"spendingPatterns\": [...], ...}"
      }
    ]
  }
  ```

## Common Issues & Solutions

### Issue: API returns 401 Unauthorized
- **Cause**: API key required in this environment
- **Solution**: Feature only works in Claude artifacts environment

### Issue: CORS error
- **Cause**: Browser blocking cross-origin request
- **Solution**: May not work in all environments, designed for Claude artifacts

### Issue: Insights seem generic
- **Cause**: Not enough transaction variety
- **Solution**: Add more diverse transactions with different categories

### Issue: Slow response
- **Cause**: API processing time
- **Expected**: 3-10 seconds for response
- **Solution**: Normal behavior, wait for completion

## Browser Compatibility

Test in:
- [ ] Chrome/Edge (Chromium)
- [ ] Firefox
- [ ] Safari
- [ ] Mobile browsers

## Performance Checks

- [ ] Initial page load < 2 seconds
- [ ] AI insights generation < 15 seconds
- [ ] Cached insights load < 500ms
- [ ] No memory leaks after multiple requests

## Accessibility Checks

- [ ] All buttons have proper labels
- [ ] Keyboard navigation works
- [ ] Screen reader compatible (ARIA labels)
- [ ] Loading states clearly indicated

## Success Criteria

✅ All tests pass
✅ No console errors
✅ No API key configuration needed
✅ Feature works out-of-the-box
✅ Error messages are user-friendly
✅ Caching works correctly
✅ UI is responsive and accessible

## Notes

- First-time API call may take longer (5-10 seconds)
- Subsequent cached calls should be instant
- Rate limiting may apply if too many requests
- Feature designed for Claude artifacts environment
