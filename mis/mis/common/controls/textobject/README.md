# NewMIS Textobject Library

The NewMIS Textobject Library is aimed towards making working with textobjects simpler.
The main Focus is creating more readable and maintainable details-UIs by abstracting the commonly used patterns and creating custom controls for the fields used in the details-views.

## Textobject create and update

Textobjects are created by using the standard OData way of sending POST-request to the entityset-URL with a JSON-Object as payload.
In order to provide deep update capabilities with our back-end-stack, we cannot use the standard update-mechanism as the used framework does not support it.

### Deep Update

In order to do a deep update (including navigation property entries), we have to make a create-call with the ID of the textobject set.

Navigation properties should be delivered in the deep update payload as an array of objects that only contain the ID of the entry (the name of the ID-property depends in the entity-type).

Example-Payload:

	POST /AbcSet
	{
		ID: "some-unique-identifier",
		Subject: "Some Title",
		Users: [{
			UserID: "user-id-1"
		},{
			UserID: "user-id-2"
		}]
	}


## Layout

The old details layouts follow the same pattern and used to achieve this by putting SimpleForms (and additional controls) in VBoxes in FlexBoxes in Scrollcontainers in Flexboxes in Flexboxes. There was a Form for display mode and one for edit mode and all data was manipulated directly on the OData model via bindings.

The new `DetailsLayout` has six aggregations, corresponding to the distinct parts of every details View:
 - `header` - The title and buttons for every textobject
 - `relations` - The related objects button bar
 - `left` - The left side of the split fields (top part on small screens)
 - `right` - The right side of the split fields (bottom part on small screens)
 - `full` - The full width fields below the split part
 - `footer` - The text object footer (counter and copyright)

The `DetailsLayout` accepts controls of type `mis.common.controls.textobject.Field` for left and right, and any `sap.ui.core.Control` for the other aggregations. In case a Field is added to the aggregation it will get a title and will be marked as mandatory based on its properties.

### Layout API

The `DetailsLayout` provides two important methods:

 - `getAllFields()` which returns all Fields addded to the left-, right-, and full-aggregations.
 - `setEditMode(bool)` which sets the edit mode on the layout and switches all added fields to edit mode.

This leads to the rule that all controls that can change data in edit mode should be `mis.common.controls.textobject.Field` so they can be retrieved by calling `getAllFields()` which is used for validation and data retrieval (see Field-API).

## Field API

The `Field` is the base class for all controls used in the `DetailsLayout` that can manipulate data in edit mode or have a label/title assigned.

**TODO: Current exception is the Subject line which is part of the "old" header fragment**

All fields must have the following API:

 - Properties:
   - `title` (string)
   - `value` (any)
   - `mandatory` (bool)
   - `editMode` (bool)
 - Events:
   - `change`
 - Methods:
   - `getSaveData()` (map)
   - `getContentControl()` (sap.ui.core.Control)

`title` is the string that is used as the label for the field.

`mandatory` defines whether the field is shown with an asterisk and checked for a value before sending a save/update-request.

`editMode` should only be set by/on the parent-layout.

`getContentControl()` returns the control that should be rendered based on the editMode property.

`getSaveData()` returns a map with the OData-property-name(s) as key(s) and the value(s) as value(s). This way the data from all fields can be easily merged into the final payload by using `Obect.assign()`.

### Fields

Display only:
 - Access
 - LastChange
 - ReadOnly

Single Value:
 - Date
 - Person
 - Select
 - String
 - Text

Two values:
 - DoubleDate

List value
 - OrgUnitMulti
 - PersonMulti
 - ProcessAreaMulti
 - RiskCategoryMulti

Base/Intermediate classes:
 - Field
 - ValueHelp
 - ValueHelpHierarchy
