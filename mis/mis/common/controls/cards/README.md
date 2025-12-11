# MIS Cards Prototype

The mis cards prototype was implemented to evaluate a possible solution for card/tile based layout with specialized configuration handling based on context.
The three main contexts are:

* Organizational Unit
* Meeting
* User (MyArea)

Depending on the context, different cards can be used or require different values to be manually configured.
Example: A user might add a Risk-Chart for a specific Org. Unit while in the Org. Unit context this information is preconfigured.

## Architecture

Cards are shown in a CardLayout that gets its configuration from a configuration provider. Where the configuration will be stored is not defined at this point; currently a string store without special authorization is used for demonstration purposes.

The card library is defined in the library.js file. Cards must inherit from `mis.common.controls.cards.Card` in order to be used in the layout.
All card-control available are stored in the `mis.common.controls.cards.lib` namespace; card implementation outside this namespace are not supported (can not be stored in the configuration) at this point.

### Classes

There are several classes in the library that are intended to make working with cards easier:

#### mis.common.controls.cards.Card

The base class for all card implementations.

Public API methods:

* showConfiguration - Opens the configuration dialog for the card options.
* getConfiguration - Returns the current configuration values as a map. In case configuration is provided by the parent control, the values will be merged.

Internal (for inheriting classes) API methods:

* addCardOption - Adds an existing property of the control as a configurable card option.
* getCardOptions - Returns all currently available card options.
* getCardValues - Returns the current values for all card options.

Methods to be overridden:

* onConfigurationChange - Will be called on the card instance when the configuration has changed.

#### mis.common.controls.cards.StandardCard

The current base class for all non-list cards in the card library. Contains a header with title and subtitle and a content area.

#### mis.common.controls.cards.ListCard

The current base class for all list cards in the card library. Contains a header with title and subtitle and a content area with a list

The ListCard requires the following public methods to be implemented in the child class:

* getListItem - Returns a list item as template for the bound list
* getBindingPath - Returns the path that the list items should be bound to
* getFilters - Returns filters for the list binding
* getSorters - Returns sorters for the list binding

#### mis.common.controls.cards.SimpleCard

> *Currently not used for prototype demonstration.*

Empty card with title and subtitle properties and a content aggregation. Intended to be filled programatically or used inside XML fragments.

#### mis.common.controls.cards.OrgUnitCards

A specialized CardLayout that fetches its configuration from a ConfigurationStore and hands its context (Org. Unit) down to its cards as configuration values.

#### mis.common.controls.cards.RiskChartCard

Internal base class for the three risk chart types as cards.

#### mis.common.controls.cards.DomBasedCard

> *Currently not used for prototype demonstration.*

Cards that display simple HTML or use external libraries that render HTML can inherit from this class and simply override methods to provide content to the renderer.

### Card Options

Cards can be configured by the user. In order to provide options to the user, the card control must have a property and a card option with the same name must be added via the addCardOption API method.

The following settings are available for card options

* The name of the option (must be a property of the control).
* Possible Values for the option. This will be used to provide value help.
* Title to display as label for this option.
* Whether the value can be filled from the context configuration value and from what property. (__*Implementation unfinished*__)
* Whether the property is filled from the context configuration. (__*Implementation unfinished*__)

These values define whether and how the option will be shown in the card configuration dialog when the user configures the card instance.

> The concrete configuration dialog implementation and questions like "should options with only one valid value be shown?" are not yet discussed.

### Configuration Store

Configuration Stores are used to read the configuration of a card layout context from the back end.
All Configuration stores like the simple implementation in `mis.common.controls.cards.utils.ConfigurationStore` must provide the following public interface methods:

* load - Returns a Promise that resolves when the data has been loaded from the back end.
* save - Returns a Promise that resolves when the data has been saved to the back end.
* whenLoaded - Returns a Promise that resolves when the first load has succeeded.

> The configuration data is currently saved as JSON representation in a general string store. The final configuration stores need to access a more specific API in the back-end that handles authorization correctly (Right now every user can modify all configuration data).

## Card Layout

The Card Layout is the central control for displaying cards and the user interaction with the card library.
There are three specializd layouts that inherit from the base class to implement the specific contexts in which the cards library can be used.

* `mis.common.controls.cards.OrgUnitCards` - The Card Overview Board in the context of an Organizational Unit
* `mis.common.controls.cards.MeetingCards` - The Card Board for a specific Meeting (__*Not implemented yet*__)
* `mis.common.controls.cards.UserCards` - The Card Board for a specific User/MyArea (__*Not implemented yet*__)

> The plan is to establish an intermediate class between the `mis.common.controls.cards.CardLayout` class and the specific implementations for the different contexts to seperate layout and configuration logic correctly.

### Layout Content

The card layout consists of a content area and a card library that can be activated using buttons on the top left of the layout. The content area consists of one or more groups of cards. Empty card groups are only shown in edit mode (when the card library is visible). Cards can be added to the layout and reordered via drag & drop. The layout always has at least the default group which cannot be removed. Groups can have a title, in case the title is empty, no space is reserved for it in the content area of the layout.

### The `mis.common.controls.cards.CardLayout` Base Class

The card layout in implemented as a standalone layout that switches between FlexBox and CSS Grid depending on the support of the used browser.
After the initial rendering all re-rendering of the layout and its children is kept to a minimum. The Layout even takes care of rendering its content when needed outside the normal rendering cycle. All changes to the cards are done dynamically by direct DOM-manipulation without triggering a UI5 re-rendering. In case the string based UI5 rendering has to be used for UI5 controls inside the card content area, the renderer is restricted to the specific control's content area.

> *This increases rendering performance, especially on mobile devices, and enabled efficient drag & drop. It might lead to rendering issues as the prototype has not been thoroughly tested*

## Card Library

All card control that should be available in the library must be configured in the library.js file as part or the `mis.common.controls.cards.constants.LibraryCards` array.

Currently the card library consists of seven example cards that work in the context of an Org. Unit CardLayout:

* ActionRingChartCard - A Card showing a ring or pie chart for actions.
* IndicatorMicroChartCard - A card showing a Microchart for a manually configured IVs current PIV (depending on the currently chosen Period).
* ObjectCountCard - A card showing a simple count and a symbol for the configured object type.
* ObjectListCard - A card showing an abbreviated list ob objects. The list fragments can be found in the `mis.common.controls.cards.lib.content.objectlists` namespace.
* RiskIssueRadarCard - Shows the Risk Issue Radar.
* RiskMapCard - Shows the Risk Map.
* RiskSSUCard - Shows the Risk SSU Matrix.
