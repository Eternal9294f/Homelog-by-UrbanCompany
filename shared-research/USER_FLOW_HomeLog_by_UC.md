# User Flow: HomeLog by UC (Inside Urban Company App)

## End-to-End Flow

```mermaid
flowchart TD
    A["1. UC Home Screen"] -->|"Tap 'HomeLog by Urban Company' card or bottom tab"| B["2. HomeLog Master Ledger"]
    A2["1b. UC Bookings Tab"] -->|"Tap 'Save Visit to HomeLog' on completed job"| C["Post-Booking Receipt Modal"]
    C -->|"Save Visit to HomeLog"| B
    B -->|"Tap '+ Log a Service'"| D["3. Log a Service Sheet"]
    D -->|"Pick Household, City, 12 UC Services, Timeframe, Notes"| B
    B -->|"Tap any logged service pill"| E{"4. Evaluate Lifecycle State"}
    E -->|"Inside healthy window"| F["5a. Healthy Anti-Nudge View ('No Service Needed Yet')"]
    E -->|"Inside 30-60d upkeep window"| G["5b. Upcoming Care Window ('Follow-Up Open')"]
    F --> H["Opt-in Reminder Toggle + .ics Calendar Export"]
    G --> H
    G --> I["6. Before You Schedule (2x2 Prep Grid)"]
    I -->|"User decides to book"| J["Open UC Bookings (No Auto-Booking)"]
```

## Screen-by-Screen Expectations
1. **UC Home (`Home` tab):** Looks like Urban Company's consumer home screen with a centered **HomeLog by Urban Company** entry card.
2. **UC Bookings (`Bookings` tab):** Shows completed UC bookings with a 1-click **Save Visit to HomeLog** action.
3. **HomeLog Master Ledger (`HomeLog` tab):** Centered `HomeLog / BY URBAN COMPANY` title, `+ Log a Service` button, sample household switcher, and asset selector pills.
4. **Log a Service Sheet:** Modal overlay with 3-column Household Type, City, 12 Core UC Services, timeframe, and optional visit notes.
5. **Detail View (Healthy vs. Due):** Shows honest status, Last Serviced / Next Check, visit notes, opt-in reminder toggle, `.ics` export, and (when due) the inline **Before You Schedule** 2x2 prep grid.
6. **Profile (`Profile` tab):** Shows active City, Household Setup, and local-only privacy guarantee.
